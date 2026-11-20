import "server-only";
import { cacheLife } from "next/cache";
import { findAllowed } from "@/data/programs";
import { blocks, tagText } from "./xml";
import { toHttpsUrl } from "./safe-link";

// 한국사회보장정보원 "중앙부처복지서비스" 상세조회(callTp=D).
// 키(WELFARE_API_KEY)는 서버에서만 읽고, 주소·키를 로그나 오류 문구에 내보내지 않는다.
const BASE = "https://apis.data.go.kr/B554287/NationalWelfareInformationsV001";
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

  const res = await fetch(
    `${BASE}/NationalWelfaredetailedV001?serviceKey=${key}&callTp=D&servId=${id}`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (!res.ok) throw new Error(`http-${res.status}`);
  const xml = await res.text();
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
async function getProgramCached(id: string): Promise<Program> {
  "use cache";
  cacheLife("days");
  const p = await fetchDetail(id);
  return { ...p, fetchedAt: new Date().toISOString() };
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
