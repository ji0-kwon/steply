// PRD R1(매칭 조건)과 R5(정렬)를 한곳에 모은 파일. 화면·서버가 같은 규칙을 쓴다.
import type { Conditions } from "./conditions";
import { categoryByKey, CATEGORIES, NATIONWIDE, UNSURE } from "./constants";
import type { Tables } from "./database.types";
import { deadlineInfo } from "./time";

export type Program = Tables<"steply_programs">;

export type MatchDetail = {
  age: boolean;
  region: boolean;
  /** 상황이 맞는지. 고른 상황이 없거나 '아직 잘 모르겠음' 이면 null (따지지 않음) */
  tags: boolean | null;
  /** 겹치는 상황 태그 */
  sharedTags: string[];
};

export function matchDetail(p: Program, c: Conditions): MatchDetail {
  const age = c.age >= p.age_min && c.age <= p.age_max;
  const region = p.region === NATIONWIDE || p.region === c.region;

  const picked = c.tags.filter((t) => t !== UNSURE);
  const skipTags = picked.length === 0 || c.tags.includes(UNSURE);
  const sharedTags = picked.filter((t) => p.situation_tags.includes(t));
  // 제도 태그가 비어 있으면 모든 상황에 해당한다.
  const tags = skipTags ? null : p.situation_tags.length === 0 || sharedTags.length > 0;

  return { age, region, tags, sharedTags };
}

/** R1: 나이·지역·상황을 모두 만족하는가 */
export function matches(p: Program, c: Conditions): boolean {
  const d = matchDetail(p, c);
  return d.age && d.region && d.tags !== false;
}

export type SortMode = "deadline" | "category";

/** 마감 임박 순 → 상시 → 마감된 것 (R5) */
function deadlineRank(p: Program, today: string): [number, number] {
  const info = deadlineInfo(p.deadline, today);
  if (info.kind === "closed") return [2, -info.days]; // 방금 마감된 것부터
  if (info.kind === "always") return [1, 0];
  return [0, info.days];
}

/**
 * 정렬. 마감 임박 → 상시 → 마감됨 순서(R5)를 지키고, 같은 순서 안에서는
 * 내가 고른 상황과 겹치는 태그가 많은 제도를 위로 올린다(조건을 주었을 때). 그래도 같으면 이름순.
 */
export function sortPrograms(list: Program[], today: string, mode: SortMode, c?: Conditions): Program[] {
  const order = CATEGORIES.map((c) => c.key as string);
  return [...list].sort((a, b) => {
    if (mode === "category") {
      const byCat = order.indexOf(a.category) - order.indexOf(b.category);
      if (byCat !== 0) return byCat;
    }
    const [ga, da] = deadlineRank(a, today);
    const [gb, db] = deadlineRank(b, today);
    if (ga !== gb) return ga - gb;
    if (da !== db) return da - db;
    if (c) {
      const diff = matchDetail(b, c).sharedTags.length - matchDetail(a, c).sharedTags.length;
      if (diff !== 0) return diff;
    }
    return a.name.localeCompare(b.name, "ko");
  });
}

export function isKnownCategory(key: string): boolean {
  return categoryByKey(key) !== undefined;
}
