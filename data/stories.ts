// 예시 경험담. 실제 사람의 이야기가 아니라 이해를 돕기 위해 만든 이야기다.
// 화면에는 항상 "예시 이야기예요"를 눈에 띄게 함께 보여 준다(PRD 3번·5번).
// 특정 제도의 혜택을 약속하는 말이나 실제 사례처럼 읽히는 말(숫자, 기관 이름 등)은 쓰지 않는다.
import type { GoalValue } from "@/lib/choices";

export type Story = {
  id: string;
  goal: GoalValue;
  who: string;
  title: string;
  body: string;
};

export const STORIES: readonly Story[] = [
  {
    id: "exam-1",
    goal: "exam",
    who: "16세, 예시",
    title: "검정고시, 어디서부터 해야 할지 몰랐어요",
    body: "학교를 나온 뒤 며칠은 아무것도 손에 안 잡혔어요. 찾아보다가 학교 밖 청소년을 돕는 곳이 있다는 걸 알았어요. 처음엔 전화 한 통 거는 것도 떨렸는데, 오늘 할 일 하나만 정하고 나니 마음이 조금 가벼워졌어요.",
  },
  {
    id: "work-1",
    goal: "work",
    who: "17세, 예시",
    title: "일을 해 보고 싶은데 막막했어요",
    body: "알바 공고를 보면 나이 제한이 많아서 자꾸 포기하게 됐어요. 취업을 도와주는 제도가 있다는 걸 알게 돼서, 일단 내 조건이 맞는지부터 확인해 보기로 했어요. 한 번에 다 알 필요는 없다고 생각하니 숨이 조금 쉬어졌어요.",
  },
  {
    id: "career-1",
    goal: "career",
    who: "19세, 예시",
    title: "하고 싶은 게 뭔지 모르겠었어요",
    body: "다들 정해 둔 것 같아서 혼자 뒤처진 기분이었어요. 그래서 정하기 전에 이것저것 해 볼 수 있는 곳부터 찾아봤어요. 정답을 찾는 게 아니라 하나씩 해 보는 거라고 생각하니 조금 편해졌어요.",
  },
  {
    id: "rest-1",
    goal: "rest",
    who: "15세, 예시",
    title: "아무것도 하기 싫은 날이 길었어요",
    body: "쉬어도 되는 건지 계속 불안했어요. 말하기 어려워서 문자나 온라인으로 이야기할 수 있는 곳을 찾아봤어요. 얼굴을 보지 않아도 되니까 처음 말을 꺼내는 게 훨씬 덜 무서웠어요.",
  },
  {
    id: "rest-2",
    goal: "rest",
    who: "18세, 예시",
    title: "이야기할 사람이 필요했어요",
    body: "가족에게는 말하기 어려운 마음이 있었어요. 전화로 이야기를 들어 주는 곳이 있다는 걸 알고 번호를 적어 뒀어요. 바로 걸지 않아도 괜찮았고, 적어 둔 것만으로도 든든했어요.",
  },
];

export function storiesFor(goal: GoalValue): Story[] {
  return STORIES.filter((s) => s.goal === goal);
}
