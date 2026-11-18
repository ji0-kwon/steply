// 중앙부처 복지서비스(복지로, 공공데이터포털 15090532) → Steply 제도 형식으로 바꾸는 가져오기 스크립트.
//
// 하는 일: API 에서 청소년 관련 서비스를 모두 읽고(DB 에는 쓰지 않는다), 확인용 JSON 과 DB 에 넣을 SQL 파일을 만든다.
// 쓰는 법:  node --env-file=.env.local scripts/import-welfare.mjs [출력폴더]
//           (.env.local 에 DATA_GO_KR_SERVICE_KEY 가 있어야 한다. 키는 화면·파일에 찍지 않는다)
// 나이 범위: 이 API 는 나이 범위를 주지 않아서, 나이(9~24)별로 조회해 "그 나이에 나오는 서비스"로 범위를 계산한다.
// 한계:      지역은 중앙부처 서비스라 모두 '전국 공통', 마감일은 API 에 없어서 비움(상시).

import fs from "node:fs";
import path from "node:path";

const KEY = process.env.DATA_GO_KR_SERVICE_KEY;
if (!KEY) {
  console.error("DATA_GO_KR_SERVICE_KEY 가 없어요. .env.local 에 넣어 주세요.");
  process.exit(1);
}
const OUT = process.argv[2] ?? ".";
const BASE = "https://apis.data.go.kr/B554287/NationalWelfareInformationsV001/NationalWelfarelistV001";
const AGE_MIN = 9, AGE_MAX = 24;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseList(xml) {
  const code = /<resultCode>(.*?)<\/resultCode>/.exec(xml)?.[1];
  const msg = /<resultMessage>(.*?)<\/resultMessage>/.exec(xml)?.[1];
  const total = Number(/<totalCount>(\d+)<\/totalCount>/.exec(xml)?.[1] ?? 0);
  const items = [...xml.matchAll(/<servList>([\s\S]*?)<\/servList>/g)].map((m) => {
    const o = {};
    for (const t of m[1].matchAll(/<(\w+)>([\s\S]*?)<\/\1>/g)) o[t[1]] = decode(t[2].trim());
    return o;
  });
  return { code, msg, total, items };
}
function decode(s) {
  return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

async function call(params) {
  const u = new URL(BASE);
  const all = { serviceKey: KEY, callTp: "L", pageNo: "1", numOfRows: "500", srchKeyCode: "003", ...params };
  for (const [k, v] of Object.entries(all)) u.searchParams.set(k, String(v));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(u);
      const xml = await res.text();
      const r = parseList(xml);
      if (r.code !== "0") throw new Error(`API 오류 ${r.code} ${r.msg}`);
      return r;
    } catch (e) {
      if (attempt === 3) throw e;
      await sleep(800 * attempt);
    }
  }
}

async function fetchAll(params) {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const r = await call({ ...params, pageNo: page });
    out.push(...r.items);
    if (out.length >= r.total || r.items.length === 0) break;
    await sleep(150);
  }
  return out;
}

// 1) 청소년 서비스 전체(생애주기 003=청소년) + "학교 밖" 검색어로 찾은 것
const byId = new Map();
for (const it of await fetchAll({ lifeArray: "003", searchWrd: "" })) byId.set(it.servId, it);
for (const w of ["학교 밖", "학교밖", "검정고시"]) {
  for (const it of await fetchAll({ searchWrd: w })) if (!byId.has(it.servId)) byId.set(it.servId, { ...it, _viaSearch: w });
}
console.log("1) 청소년 관련 서비스 후보:", byId.size, "개");

// 2) 나이별로 조회해서 나이 범위 계산
const ageSeen = new Map(); // servId -> Set(나이)
for (let age = AGE_MIN; age <= AGE_MAX; age++) {
  const items = [...(await fetchAll({ lifeArray: "003", age })), ...(await fetchAll({ searchWrd: "학교", age }))];
  for (const it of items) {
    if (!byId.has(it.servId)) continue;
    if (!ageSeen.has(it.servId)) ageSeen.set(it.servId, new Set());
    ageSeen.get(it.servId).add(age);
  }
  process.stdout.write(`  나이 ${age} 조회 완료\r`);
}
console.log("\n2) 나이별 조회 완료");

// 3) Steply 형식으로 바꾸기
const todayKST = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const has = (s, ...ks) => ks.some((k) => s.includes(k));

// 분류 규칙: 일부러 엄격하게 한다. 잘 모르겠으면 태그를 비운다(비면 "모든 상황"에 해당하므로 누락되지 않는다).
// 분야는 이름·요약에서 "상담/취업/학업" 같은 뚜렷한 말이 있을 때만 상담·학습·일 경험으로, 나머지는 생활로 둔다.
function mapCategory(it) {
  const th = it.intrsThemaArray ?? "", text = `${it.servNm} ${it.servDgst ?? ""}`;
  if (has(th, "교육") || has(text, "검정고시", "학업", "학습", "장학", "교육비")) return "학습";
  if (has(th, "일자리") || has(text, "취업", "인턴", "일 경험", "일자리")) return "일 경험";
  if (has(th, "정신건강") || has(text, "상담", "심리")) return "상담";
  return "생활";
}
function mapTags(it) {
  const th = it.intrsThemaArray ?? "", tg = it.trgterIndvdlArray ?? "", text = `${it.servNm} ${it.servDgst ?? ""}`;
  const tags = new Set();
  if (has(text, "검정고시", "학교 밖", "학교밖")) tags.add("검정고시 준비");
  if (has(text, "진로", "적성", "직업체험", "학교 밖", "학교밖")) tags.add("진로 탐색");
  if (has(th, "일자리") || has(text, "취업", "인턴", "일 경험", "일자리")) tags.add("일 경험 원함");
  if (has(tg, "저소득", "한부모") || has(th, "생활지원", "주거", "서민금융") || has(text, "생활비", "급여", "바우처")) tags.add("경제적 어려움");
  if (has(th, "정신건강") || has(text, "상담", "심리", "마음")) tags.add("마음 돌봄 필요");
  return [...tags];
}
function clip(s, n) {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
}

const rows = [];
const skipped = [];
for (const [servId, it] of byId) {
  const ages = [...(ageSeen.get(servId) ?? [])].sort((a, b) => a - b);
  if (ages.length === 0) { skipped.push({ servId, name: it.servNm, why: "9~24세로 조회되지 않음" }); continue; }
  if (!it.servNm || !it.servDtlLink) { skipped.push({ servId, name: it.servNm, why: "이름 또는 링크 없음" }); continue; }
  rows.push({
    source_id: servId,
    name: clip(it.servNm, 100),
    summary: clip(it.servDgst || it.servNm, 200),
    age_min: ages[0],
    age_max: ages[ages.length - 1],
    region: "전국 공통",
    situation_tags: mapTags(it),
    category: mapCategory(it),
    deadline: null,
    as_of_date: todayKST,
    official_url: it.servDtlLink,
    last_checked_on: todayKST,
    is_sample: false,
    _ministry: it.jurMnofNm,
    _themes: it.intrsThemaArray,
    _life: it.lifeArray,
  });
}
rows.sort((a, b) => a.category.localeCompare(b.category, "ko") || a.name.localeCompare(b.name, "ko"));

// 4) 결과 파일
const q = (v) => (v === null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => (a.length ? `array[${a.map(q).join(",")}]::text[]` : "'{}'::text[]");
const sql =
  `-- 복지로 중앙부처 복지서비스(공공데이터포털 15090532) 가져오기 결과 ${todayKST}\n` +
  `-- source_id(복지로 서비스ID)가 같으면 갱신하고, 없으면 새로 넣는다.\n` +
  `insert into public.steply_programs\n  (source_id, name, summary, age_min, age_max, region, situation_tags, category, deadline, as_of_date, official_url, last_checked_on, is_sample)\nvalues\n` +
  rows.map((r) => `(${q(r.source_id)}, ${q(r.name)}, ${q(r.summary)}, ${r.age_min}, ${r.age_max}, ${q(r.region)}, ${arr(r.situation_tags)}, ${q(r.category)}, ${q(r.deadline)}, ${q(r.as_of_date)}, ${q(r.official_url)}, ${q(r.last_checked_on)}, false)`).join(",\n") +
  `\non conflict (source_id) do update set\n  name = excluded.name, summary = excluded.summary, age_min = excluded.age_min, age_max = excluded.age_max,\n  situation_tags = excluded.situation_tags, category = excluded.category, as_of_date = excluded.as_of_date,\n  official_url = excluded.official_url, last_checked_on = excluded.last_checked_on, is_sample = false;\n`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "welfare-import.json"), JSON.stringify({ fetchedOn: todayKST, count: rows.length, skipped, rows }, null, 2));
fs.writeFileSync(path.join(OUT, "welfare-import.sql"), sql);

const count = (f) => rows.reduce((m, r) => ((m[f(r)] = (m[f(r)] ?? 0) + 1), m), {});
console.log("3) 변환 결과:", rows.length, "개 (건너뜀", skipped.length, "개)");
console.log("   분야:", JSON.stringify(count((r) => r.category)));
console.log("   상황 태그 없음:", rows.filter((r) => r.situation_tags.length === 0).length, "개");
console.log("   나이 범위 분포(최소~최대 상위):", JSON.stringify(Object.entries(count((r) => `${r.age_min}~${r.age_max}`)).sort((a, b) => b[1] - a[1]).slice(0, 6)));
console.log("   저장 위치:", path.resolve(OUT));
