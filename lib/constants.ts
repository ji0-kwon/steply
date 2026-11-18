// PRD 의 고정 목록(지역·상황 태그·분야)을 한곳에 모은 파일.
// 값(value)은 DB 에 들어 있는 글자와 똑같아야 한다. 화면에 보이는 글자(label)만 따로 둘 수 있다.

export const AGE_MIN = 9;
export const AGE_MAX = 24;
export const DEFAULT_AGE = 16;
export const DEFAULT_REGION = "서울";

export const NATIONWIDE = "전국 공통";
export const UNSURE = "아직 잘 모르겠음";

export const REGIONS = [
  { value: "서울", label: "서울특별시" },
  { value: "부산", label: "부산광역시" },
  { value: "대구", label: "대구광역시" },
  { value: "인천", label: "인천광역시" },
  { value: "광주", label: "광주광역시" },
  { value: "대전", label: "대전광역시" },
  { value: "울산", label: "울산광역시" },
  { value: "세종", label: "세종특별자치시" },
  { value: "경기", label: "경기도" },
  { value: "강원", label: "강원특별자치도" },
  { value: "충북", label: "충청북도" },
  { value: "충남", label: "충청남도" },
  { value: "전북", label: "전북특별자치도" },
  { value: "전남", label: "전라남도" },
  { value: "경북", label: "경상북도" },
  { value: "경남", label: "경상남도" },
  { value: "제주", label: "제주특별자치도" },
] as const;

/** 카드·상세에서 지역을 짧게 보여 줄 때: '전국 공통' 은 '전국' 으로 */
export function regionShort(region: string): string {
  return region === NATIONWIDE ? "전국" : region;
}

/** 입력 화면의 상황 선택지. 마지막(아직 잘 모르겠음)은 입력 전용이라 제도 태그로는 쓰지 않는다. */
export const SITUATIONS = [
  { value: "검정고시 준비", label: "검정고시 준비" },
  { value: "진로 탐색", label: "진로 탐색" },
  { value: "일 경험 원함", label: "일 경험 원함" },
  { value: "경제적 어려움", label: "경제적 어려움" },
  { value: "마음 돌봄 필요", label: "마음 돌봄" },
  { value: UNSURE, label: "아직 모르겠어요" },
] as const;

export function situationLabel(value: string): string {
  return SITUATIONS.find((s) => s.value === value)?.label ?? value;
}

export type CategoryKey = "상담" | "학습" | "생활" | "일 경험";
export type CategoryIconName = "chat" | "book" | "home" | "briefcase";

/**
 * 분야 4개. 분야는 색이 아니라 "아이콘 모양 + 글자"로 구분한다.
 * 모든 분야가 같은 윤곽선(라인) 스타일을 쓴다 → 아래 CATEGORY_* 클래스.
 */
export const CATEGORIES: ReadonlyArray<{
  key: CategoryKey;
  slug: string;
  icon: CategoryIconName;
}> = [
  { key: "상담", slug: "counseling", icon: "chat" },
  { key: "학습", slug: "learning", icon: "book" },
  { key: "생활", slug: "living", icon: "home" },
  { key: "일 경험", slug: "work", icon: "briefcase" },
];

/**
 * 칩(고르는 알약 버튼) 공통 모양. 홈의 상황 칩, 결과의 조건·정렬 칩, 분야 칩이 모두 같은 크기·같은 선택 표현을 쓴다.
 * 선택됨 = 귤색 옅은 면 + 진한 오렌지 테두리 + 체크 아이콘(색만으로 알리지 않는다)
 */
export const CHIP =
  "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] px-4 text-[15px] leading-5";
export const CHIP_ON = "border-brand-ink bg-brand-tint font-extrabold text-ink";
export const CHIP_OFF = "border-edge bg-surface font-bold text-ink hover:bg-soft";

/** 화면의 주 버튼(눌러야 하는 것): 귤색 면 + 짙은 글자. 흰 글자는 대비 2.2:1 이라 쓰지 않는다 */
export const BTN_PRIMARY =
  "inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-5 text-[17px] font-extrabold leading-6 text-ink hover:bg-brand-hover active:translate-y-px";

/** 분야 알약(카드·상세): 흰 면 + 얇은 윤곽선 */
export const CATEGORY_PILL =
  "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-edge bg-surface pl-2.5 pr-3 text-[14px] font-bold leading-5 text-ink";

/** 분야 아이콘 상자(분야 목록·분야 머리글): 흰 면 + 윤곽선 + 브랜드색 아이콘 */
export const CATEGORY_TILE =
  "inline-flex size-[52px] items-center justify-center rounded-2xl border border-edge bg-surface text-brand-ink";

export function categoryByKey(key: string) {
  return CATEGORIES.find((c) => c.key === key);
}

export function categoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}
