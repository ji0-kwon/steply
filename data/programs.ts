// 허용 목록: 사람이 확인해 고른 복지로 제도 ID만 화면에 보여 준다(PRD 5번).
// 제도 이름·대상·지원내용·신청방법은 여기에 복사해 두지 않고 API에서 읽어 온다.
// 이 목록은 2026-11-20에 복지로 공공데이터(중앙부처복지서비스) 시험 호출 결과를 보고 정했다.
import type { AgeValue, GoalValue } from "@/lib/choices";

export type AllowedProgram = {
  id: string;
  ages: readonly AgeValue[];
  goals: readonly GoalValue[];
  /** 고른 이유(내부용, 화면에 보이지 않는다) */
  note: string;
};

const ALL_AGES = ["14-15", "16-18", "19-24"] as const;
const FROM_16 = ["16-18", "19-24"] as const;

// 보이는 순서는 이 배열의 순서를 따른다.
export const PROGRAMS: readonly AllowedProgram[] = [
  { id: "WLF00000948", ages: ALL_AGES, goals: ["exam", "work", "career", "rest"], note: "학교 밖 청소년 지원(9~24세): 상담·검정고시·진로·직업체험" },
  { id: "WLF00000078", ages: ALL_AGES, goals: ["exam", "rest"], note: "청소년특별지원(9~24세, 소득 기준 있음): 학업지원비·생활비·상담비" },
  { id: "WLF00003236", ages: ALL_AGES, goals: ["rest"], note: "청소년상담1388 전화상담(9~24세)" },
  { id: "WLF00003204", ages: ALL_AGES, goals: ["rest"], note: "청소년상담1388 온라인상담(9~24세)" },
  { id: "WLF00003200", ages: ALL_AGES, goals: ["rest"], note: "청소년동반자프로그램(9~24세)" },
  { id: "WLF00001141", ages: ALL_AGES, goals: ["rest"], note: "지역사회 청소년통합지원체계(청소년안전망, 9~24세)" },
  { id: "WLF00005567", ages: FROM_16, goals: ["rest"], note: "정신건강 심리상담 바우처(상담기관 의뢰서 필요)" },
  { id: "WLF00003245", ages: FROM_16, goals: ["work", "career"], note: "국민취업지원제도(15~34세 청년 우대)" },
  { id: "WLF00006229", ages: FROM_16, goals: ["work", "career"], note: "국민내일배움카드(75세 미만, 졸업예정 아닌 고교 재학생 제외)" },
];

export function findAllowed(id: string): AllowedProgram | undefined {
  return PROGRAMS.find((p) => p.id === id);
}

export function programsFor(age: AgeValue, goal: GoalValue): AllowedProgram[] {
  return PROGRAMS.filter((p) => p.ages.includes(age) && p.goals.includes(goal));
}
