// 시험용 가짜 복지로 서버. 진짜 복지로 API는 인증키당 하루 100번까지만 부를 수 있어서,
// 화면 시험은 이 서버를 대신 쓴다. (실제 데이터가 아니라 시험용으로 줄여 만든 내용이다.)
//
// 실행:  node scripts/fake-welfare-server.mjs            (기본 3300번)
// 사용:  WELFARE_API_BASE=http://localhost:3300/B554287/NationalWelfareInformationsV001 npm run dev
//        (WELFARE_API_KEY에는 아무 값이나 넣어도 된다. "invalid-key-for-test"면 키 오류를 흉내 낸다)
// 상황 바꾸기:  /__mode?m=ok | daily-limit(하루 한도 초과) | burst(429, 곧 풀림) | hang(응답 멈춤) | 500
// 호출 횟수 보기:  /__stats
import http from "node:http";

const PORT = Number(process.env.PORT ?? 3300);
const CR = "&#13;"; // 실제 응답이 줄바꿈 대신 보내는 문자

const FIX = {
  WLF00000948: {
    nm: "학교 밖 청소년 지원", agency: "성평등가족부 학교밖청소년지원과",
    overview: "학교 밖 청소년의 개인적 수요와 특성을 고려한 상담, 교육, 직업체험 및 취업, 자립지원 프로그램을 제공하여 건강한 사회구성원으로 성장하도록 지원합니다.",
    target: "9~24세의 학교밖 청소년을 지원합니다.", criteria: "지원대상의 내용을 참고해 주시기 바랍니다.",
    benefit: `전국 학교밖청소년지원센터에서 다음과 같은 서비스를 제공합니다. ${CR}(상담지원) 초기개별상담을 통해 개인별 특성과 욕구를 파악하고 필요 시 심층 상담 등 연계 지원${CR}(학업지원) 학습동아리, 멘토링, 검정고시, 대학입시설명회 등 학력취득 및 상급학교 진학지원${CR}(진로지원) 진로탐색, 진로체험 등을 돕는 직업역량강화 프로그램${CR}(건강지원) 무료 급식 및 건강검진을 통해 학교 밖 청소년의 건강한 성장 지원${CR}지역에 따라 제공서비스 내용은 다를 수 있습니다.`,
    phone: "1388",
    steps: ["거주지 읍/면/동 주민센터, 학교밖청소년지원센터에서 ‘서비스 신청’", "담당 시/군/구청 또는 학교밖청소년지원센터에서 조사 및 심사", "담당 시/군/구청 또는 학교밖청소년지원센터에서 보장 결정"],
    contacts: [["청소년1388", "1388"]], sites: [["학교 밖 청소년지원센터 홈페이지", "www.kdream.or.kr"]],
  },
  WLF00000078: {
    nm: "청소년특별지원", agency: "성평등가족부 학교밖청소년지원과",
    overview: "사회·경제적으로 어려움을 겪는 위기청소년에게 생활비·치료비·학업지원비·심리검사 상담비 등 지원으로 건강한 성장 지원합니다.",
    target: `9세 이상 24세 이하 청소년 중 아래 대상자를 지원합니다.${CR}「청소년복지 지원법」 제19조 제1항에 따른 교육적 선도 대상자${CR}「학교 밖 청소년 지원에 관한 법률」 제2조제2호에 따른 학교 밖 청소년`,
    criteria: "청소년이 속한 가구의 소득이 일정 기준금액(중위소득 100%) 이하인 청소년을 대상으로 합니다.",
    benefit: `생활지원, 건강지원, 학업지원, 자립지원, 상담·심리지원 등을 필요에 따라 지원합니다.`,
    phone: "02-2100-6000", steps: ["거주지 시/군/구청 또는 청소년상담복지센터에서 ‘서비스 신청’", "조사 및 심사"],
    contacts: [["청소년 특별지원 문의", "02-2100-6000"]], sites: [],
  },
  WLF00003236: {
    nm: "청소년상담1388 전화상담", agency: "성평등가족부 청소년자립지원과",
    overview: "365일 24시간 연중 상시 이용가능한 비대면 청소년상담채널 운영으로 청소년 고민해소 지원 및 위기청소년을 조기발견합니다.",
    target: "9~24세 청소년을 지원합니다.", criteria: "지원대상의 내용을 참고해주시기 바랍니다.",
    benefit: "전화 1388로 청소년상담복지센터의 전문 상담을 받을 수 있습니다.", phone: "1388",
    steps: ["1388로 전화"], contacts: [["청소년상담1388", "1388"]], sites: [],
  },
  WLF00003204: {
    nm: "청소년상담1388 온라인상담", agency: "성평등가족부 청소년자립지원과",
    overview: "청소년이 언제 어디서나 편리하게 이용할 수 있는 사이버 상담 제공으로 폭력, 중독, 자살, 우울 등 청소년 문제 해결을 지원합니다.",
    target: "9~24세 청소년과 부모, 보호자, 청소년 지도자 등을 지원합니다.", criteria: "지원대상의 내용을 참고해주시기 바랍니다.",
    benefit: "문자와 온라인 채팅으로 상담을 받을 수 있습니다.", phone: "1388",
    steps: ["온라인 상담 사이트에서 상담 신청"], contacts: [["청소년상담1388", "1388"]], sites: [["청소년사이버상담센터", "www.cyber1388.kr"]],
  },
  WLF00003200: {
    nm: "청소년동반자프로그램 운영", agency: "성평등가족부 청소년자립지원과",
    overview: "위기 청소년을 대상으로 전문가가 찾아가서 심층상담을 하고, 청소년 동반자 프로그램을 통해 심리적·정서적 지지를 얻을 수 있도록 지원합니다.",
    target: "9~24세 청소년을 대상으로 지원합니다.", criteria: "지원대상의 내용을 참고해주시기 바랍니다.",
    benefit: "청소년동반자가 청소년을 직접 찾아가 상담과 연계 서비스를 제공합니다.", phone: "1388",
    steps: ["청소년상담복지센터에서 상담 신청"], contacts: [["청소년1388", "1388"]], sites: [],
  },
  WLF00001141: {
    nm: "지역사회 청소년통합지원체계(청소년안전망)", agency: "성평등가족부 청소년자립지원과",
    overview: "학업중단, 가출, 인터넷 중독 등 위기에 처한 청소년의 건강한 성장과 복지증진을 위해 상담·보호·교육·자립 등 맞춤형 서비스를 제공합니다.",
    target: "9~24세의 청소년을 대상으로 합니다.", criteria: "지원대상의 내용을 참고해 주시기 바랍니다.",
    benefit: "지역의 청소년상담복지센터가 위기 청소년에게 맞춤형 서비스를 연결합니다.", phone: "1388",
    steps: ["거주지 청소년상담복지센터에서 상담"], contacts: [["청소년1388", "1388"]], sites: [],
  },
  WLF00005567: {
    nm: "정신건강 심리상담 바우처사업", agency: "보건복지부 자살예방정책과",
    overview: "우울·불안 등 정서적 어려움으로 인해 심리상담이 필요한 국민에게 전문적인 심리상담 서비스를 제공합니다.",
    target: "우울, 불안 등 정서적 어려움으로 심리 상담이 필요한 국민에게 전문심리상담 서비스 바우처를 제공합니다.",
    criteria: `상담기관의 의뢰서가 필요합니다.${CR}※ 증빙서류: 기관에서 발급하는 의뢰서(신청일 기준 최근 3개월 이내)`,
    benefit: "전문 심리상담 서비스 이용 비용을 바우처로 지원합니다.", phone: "129",
    steps: ["거주지 읍/면/동 주민센터에서 ‘서비스 신청’", "조사 및 심사"], contacts: [["보건복지상담센터", "129"]], sites: [],
  },
  WLF00003245: {
    nm: "국민취업지원제도", agency: "고용노동부 국민취업지원기획팀",
    overview: "저소득 구직자, 청년, 경력단절여성 등 취업 취약계층을 대상으로 취업지원서비스와 생계지원을 함께 제공합니다.",
    target: "저소득 구직자, 청년, 경력단절여성 등 취업 취약계층을 지원합니다.",
    criteria: `참여자의 소득과 재산 등에 따라 두 가지 유형으로 지원합니다.${CR}Ⅰ유형: 15~69세 구직자 중 중위소득 60% 이하${CR}※ 15~34세 청년은 중위소득 120% 이하`,
    benefit: "취업활동계획 수립, 직업훈련, 일경험 프로그램과 구직촉진수당을 지원합니다.", phone: "1350",
    steps: ["거주지 관할 고용센터에서 ‘서비스 신청’", "조사 및 심사", "보장 결정"], contacts: [["고용노동부 고객상담센터", "1350"]],
    sites: [["고용24", "www.work24.go.kr"], ["고용노동부", "www.moel.go.kr"]],
  },
  WLF00006229: {
    nm: "국민내일배움카드제 직업훈련지원(훈련비, 훈련장려금)", agency: "고용노동부 인적자원개발과",
    overview: "급격한 기술발전에 적응하고 노동시장 변화에 대응하는 사회안전망 차원에서 생애에 걸친 역량개발 향상 등을 위해 국민 스스로 직업능력개발훈련을 받을 수 있도록 지원합니다.",
    target: `75세 미만 모든 국민을 대상으로 지원합니다. 단, 현직 공무원, 사립학교 교직원, 졸업예정학년이 아닌 고등학교 재학생 등은 제외합니다.`,
    criteria: "지원대상의 내용을 참고해주시기 바랍니다.",
    benefit: "훈련비를 지원하고, 조건에 맞으면 훈련장려금을 지급합니다.", phone: "1350",
    steps: ["고용24에서 ‘서비스 신청’"], contacts: [["고용노동부 고객상담센터", "1350"]], sites: [["고용24", "www.work24.go.kr"]],
  },
};

const esc = (s) => s.replace(/&(?!#\d+;)/g, "&amp;").replace(/</g, "&lt;");
const xmlDetail = (id) => {
  const f = FIX[id];
  const list = (tag, rows, link, nm) => rows.map((r) => `<${tag}><servSeCode>000</servSeCode><servSeDetailLink>${esc(r[link])}</servSeDetailLink><servSeDetailNm>${esc(r[nm])}</servSeDetailNm></${tag}>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><wantedDtl><servId>${id}</servId><servNm>${esc(f.nm)}</servNm><jurMnofNm>${esc(f.agency)}</jurMnofNm><tgtrDtlCn>${esc(f.target)}</tgtrDtlCn><slctCritCn>${esc(f.criteria)}</slctCritCn><alwServCn>${esc(f.benefit)}</alwServCn><crtrYr>2026</crtrYr><rprsCtadr>${f.phone}</rprsCtadr><wlfareInfoOutlCn>${esc(f.overview)}</wlfareInfoOutlCn><sprtCycNm>수시</sprtCycNm><srvPvsnNm>프로그램/서비스(서비스)</srvPvsnNm><lifeArray>청소년</lifeArray><intrsThemaArray>교육</intrsThemaArray>${f.steps.map((s) => `<applmetList><servSeCode>070</servSeCode><servSeDetailLink>${esc(s)}</servSeDetailLink><servSeDetailNm>신청기관연락처목록</servSeDetailNm></applmetList>`).join("")}${list("inqplCtadrList", f.contacts, 1, 0)}${list("inqplHmpgReldList", f.sites, 1, 0)}<resultCode>0</resultCode><resultMessage>SUCCESS</resultMessage></wantedDtl>`;
};

let mode = "ok";
let calls = 0;
let burstLeft = 0;
const DAILY = `<?xml version="1.0" encoding="UTF-8"?><OpenAPI_ServiceResponse><cmmMsgHeader><errMsg>LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS_ERROR</errMsg><returnAuthMsg>일일 서비스 요청제한 횟수 초과 에러</returnAuthMsg><returnReasonCode>22</returnReasonCode></cmmMsgHeader></OpenAPI_ServiceResponse>`;

http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost");
  if (u.pathname === "/__mode") { mode = u.searchParams.get("m") ?? "ok"; burstLeft = mode === "burst" ? 2 : 0; res.end(mode); return; }
  if (u.pathname === "/__stats") { res.end(JSON.stringify({ calls, mode })); return; }
  if (!u.pathname.endsWith("/NationalWelfaredetailedV001")) { res.writeHead(404); res.end(); return; }
  calls++;
  if ((u.searchParams.get("serviceKey") ?? "") === "invalid-key-for-test") {
    res.writeHead(401, { "content-type": "application/xml" });
    res.end(`<OpenAPI_ServiceResponse><cmmMsgHeader><errMsg>SERVICE_KEY_IS_NOT_REGISTERED_ERROR</errMsg><returnReasonCode>30</returnReasonCode></cmmMsgHeader></OpenAPI_ServiceResponse>`);
    return;
  }
  if (mode === "hang") return; // 응답하지 않는다
  if (mode === "500") { res.writeHead(500); res.end("error"); return; }
  if (mode === "daily-limit") {
    res.writeHead(429, { "content-type": "application/xml", "x-ratelimit-limit": "100", "x-ratelimit-remaining": "0" });
    res.end(DAILY);
    return;
  }
  if (mode === "burst" && burstLeft > 0) { burstLeft--; res.writeHead(429, { "content-type": "application/xml" }); res.end("<error>too many requests</error>"); return; }
  const id = u.searchParams.get("servId") ?? "";
  if (!FIX[id]) { res.writeHead(200, { "content-type": "application/xml" }); res.end(`<wantedDtl><resultCode>99</resultCode><resultMessage>NO_DATA</resultMessage></wantedDtl>`); return; }
  res.writeHead(200, { "content-type": "application/xml; charset=utf-8" });
  res.end(xmlDetail(id));
}).listen(PORT, () => console.log(`가짜 복지로 서버: http://localhost:${PORT}`));
