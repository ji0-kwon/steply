import "server-only";
import { cacheLife } from "next/cache";
import { findAllowed } from "@/data/programs";
import { blocks, tagText } from "./xml";
import { toHttpsUrl } from "./safe-link";
import { fetchTextWithRetry } from "./fetch-retry";
import { mapWithConcurrency } from "./pool";

// 한국사회보장정보원 "중앙부처복지서비스" 상세조회(callTp=D).
// 키(WELFARE_API_KEY)는 서버에서만 읽고, 주소·키를 로그나 오류 문구에 내보내지 않는다.
const DEFAULT_BASE = "https://apis.data.go.kr/B554287/NationalWelfareInformationsV001";

// 시험할 때 진짜 복지로를 부르지 않도록(하루 호출 한도가 있다) 내 컴퓨터의 가짜 서버 주소로 바꿀 수 있다.
// localhost / 127.0.0.1 의 http 주소만 받아들이고, 그 밖의 값은 무시해서 키가 엉뚱한 곳으로 가지 않게 한다.
function apiBase(): string {
  const override = process.env.WELFARE_API_BASE;
  if (!override) return DEFAULT_BASE;
  try {
    const u = new URL(override);
    if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) {
      return override.replace(/\/$/, "");
    }
  } catch {
    // 잘못된 값은 아래에서 기본값으로 돌아간다
  }
  return DEFAULT_BASE;
}
const ID_FORMAT = /^[A-Za-z0-9_-]{1,40}$/;

export type Program = {
  id: string;
  name: string;
  /** 예: "성평등가족부 학교밖청소년지원과" */
  agency: string;
  /** 부처 이름만(첫 단어) */
  ministry: string;
  overview: string;
  target: string;
  criteria: string;
  benefit: string;
  phone: string;
  steps: string[];
  contacts: { label: string; value: string }[];
  sites: { label: string; url: string }[];
  /** 복지로 안내 페이지(공식 사이트 바로가기) */
  officialUrl: string;
  /** 정보를 불러온 시각(ISO) */
  fetchedAt: string;
};

async function fetchDetail(id: string): Promise<Omit<Program, "fetchedAt">> {
  if (!ID_FORMAT.test(id) || !findAllowed(id)) throw new Error("not-allowed");
  const raw = process.env.WELFARE_API_KEY;
  if (!raw) throw new Error("api-key-missing");
  const key = raw.includes("%") ? raw : encodeURIComponent(raw);

  // 가끔 응답이 멈추므로 짧게 기다리고 다시 시도한다(fetch-retry.ts).
  const xml = await fetchTextWithRetry(
    `${apiBase()}/NationalWelfaredetailedV001?serviceKey=${key}&callTp=D&servId=${id}`,
  );
  if (tagText(xml, "resultCode") !== "0" || tagText(xml, "servId") !== id) throw new Error("bad-response");

  const agency = tagText(xml, "jurMnofNm");
  return {
    id,
    name: tagText(xml, "servNm"),
    agency,
    ministry: agency.split(" ")[0] ?? agency,
    overview: tagText(xml, "wlfareInfoOutlCn"),
    target: tagText(xml, "tgtrDtlCn"),
    criteria: tagText(xml, "slctCritCn"),
    benefit: tagText(xml, "alwServCn"),
    phone: tagText(xml, "rprsCtadr"),
    steps: blocks(xml, "applmetList").map((b) => tagText(b, "servSeDetailLink")).filter(Boolean),
    contacts: blocks(xml, "inqplCtadrList")
      .map((b) => ({ label: tagText(b, "servSeDetailNm"), value: tagText(b, "servSeDetailLink") }))
      .filter((c) => c.value),
    sites: blocks(xml, "inqplHmpgReldList").flatMap((b) => {
      const url = toHttpsUrl(tagText(b, "servSeDetailLink"));
      return url ? [{ label: tagText(b, "servSeDetailNm") || url, url }] : [];
    }),
    officialUrl: `https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=${id}&wlfareInfoReldBztpCd=01`,
  };
}

// 하루 동안 캐시한다. 실패(throw)는 캐시되지 않아서, 다음 요청에서 다시 시도한다.
// 복지로 API는 요청이 몰리면 429(너무 많은 요청)로 막기 때문에, 서버들이 함께 쓰는 공유 캐시
// ("use cache: remote")에 둔다. 그러면 제도마다 하루에 한 번만 복지로를 부른다.
// (공유 캐시가 없는 곳, 예를 들어 내 컴퓨터에서는 서버 메모리 캐시로 동작한다.)
async function getProgramCached(id: string): Promise<Program> {
  "use cache: remote";
  cacheLife("days");
  const p = await fetchDetail(id);
  return { ...p, fetchedAt: new Date().toISOString() };
}

// 여러 제도를 불러온다. 동시에 최대 2개씩만 보내고(요청 제한 때문), 순서는 그대로 돌려준다. 실패한 것은 null.
export async function loadPrograms(ids: readonly string[]): Promise<(Program | null)[]> {
  return mapWithConcurrency(ids, 2, (id) => loadProgram(id));
}

// 화면에서 쓰는 함수: 실패하면 null(안내 화면을 보여 주기 위해). 이유는 로그에만 남기고 키·주소는 남기지 않는다.
export async function loadProgram(id: string): Promise<Program | null> {
  try {
    return await getProgramCached(id);
  } catch (e) {
    console.error("welfare: 제도 정보를 불러오지 못했어요", id, e instanceof Error ? e.message : "unknown");
    return null;
  }
}
