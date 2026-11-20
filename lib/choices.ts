// 첫 화면에서 고르는 값(나이대, 하고 싶은 것)과 주소(?age=&goal=)에서 읽는 방법.
// 이 값은 주소로만 전달하고 어디에도 저장하지 않는다(PRD 5번). 목록·상세 화면도 여기를 쓴다.

export const AGES = [
  { value: "14-15", label: "만 14~15세" },
  { value: "16-18", label: "만 16~18세" },
  { value: "19-24", label: "만 19~24세" },
] as const;

export const GOALS = [
  { value: "exam", label: "검정고시 준비" },
  { value: "work", label: "일·알바" },
  { value: "career", label: "진로 찾기" },
  { value: "rest", label: "쉬며 마음 돌보기" },
] as const;

export type AgeValue = (typeof AGES)[number]["value"];
export type GoalValue = (typeof GOALS)[number]["value"];

// 주소의 값은 믿지 않는다. 목록에 없는 값이면 null(고르지 않음)로 본다.
export function parseAge(v: unknown): AgeValue | null {
  return AGES.find((a) => a.value === v)?.value ?? null;
}
export function parseGoal(v: unknown): GoalValue | null {
  return GOALS.find((g) => g.value === v)?.value ?? null;
}
