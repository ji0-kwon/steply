// 사용자가 홈에서 입력하는 "내 조건"(나이·지역·상황). PRD R7: DB에는 넣지 않고 기기에만 남긴다.
import {
  AGE_MAX,
  AGE_MIN,
  DEFAULT_AGE,
  DEFAULT_REGION,
  NATIONWIDE,
  REGIONS,
  SITUATIONS,
} from "./constants";

export type Conditions = {
  age: number;
  region: string;
  tags: string[];
};

export const DEFAULT_CONDITIONS: Conditions = {
  age: DEFAULT_AGE,
  region: DEFAULT_REGION,
  tags: [],
};

export const STORAGE_KEY = "steply:conditions";

export function clampAge(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_AGE;
  return Math.min(AGE_MAX, Math.max(AGE_MIN, Math.round(n)));
}

const REGION_VALUES: string[] = [...REGIONS.map((r) => r.value), NATIONWIDE];
const TAG_VALUES: string[] = SITUATIONS.map((s) => s.value);

/** 어디서 왔든(주소, 저장소) 모양을 바로잡아 안전한 조건으로 만든다 */
export function normalizeConditions(input: {
  age?: unknown;
  region?: unknown;
  tags?: unknown;
}): Conditions {
  const age = clampAge(typeof input.age === "number" ? input.age : Number(input.age));
  const region =
    typeof input.region === "string" && REGION_VALUES.includes(input.region)
      ? input.region
      : DEFAULT_REGION;
  const tags = Array.isArray(input.tags)
    ? input.tags.filter((t): t is string => typeof t === "string" && TAG_VALUES.includes(t))
    : [];
  return { age, region, tags: [...new Set(tags)] };
}

type SearchParams = Record<string, string | string[] | undefined>;

export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** 주소의 ?age=16&region=서울&tags=a,b 를 조건으로 */
export function parseSearchParams(sp: SearchParams): Conditions {
  const rawTags = firstParam(sp.tags);
  return normalizeConditions({
    age: firstParam(sp.age),
    region: firstParam(sp.region),
    tags: rawTags ? rawTags.split(",") : [],
  });
}

/** 조건을 주소 뒤에 붙일 글자로. 예: age=16&region=서울&tags=검정고시 준비 */
export function toQueryString(c: Conditions, extra: Record<string, string> = {}): string {
  const q = new URLSearchParams({ age: String(c.age), region: c.region });
  if (c.tags.length > 0) q.set("tags", c.tags.join(","));
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  return q.toString();
}
