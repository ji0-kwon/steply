// 날짜 계산 도구. PRD R3(오래된 정보), R4(마감 표시)의 기준은 "한국 날짜(서버 시계)"다.
// 날짜는 'YYYY-MM-DD' 글자로만 다룬다. (시간대 때문에 하루가 밀리는 것을 막기 위해서)

const KST = "Asia/Seoul";
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

/** 오늘 날짜(한국 기준) 'YYYY-MM-DD'. 서버에서 부를 때는 먼저 connection() 을 기다려야 한다. */
export function todayKST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: KST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function parts(date: string): [number, number, number] {
  const [y, m, d] = date.split("-").map(Number);
  return [y, m, d];
}

function toUTC(date: string): number {
  const [y, m, d] = parts(date);
  return Date.UTC(y, m - 1, d);
}

/** from 에서 to 까지 며칠인지 (to 가 나중이면 양수) */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUTC(to) - toUTC(from)) / 86_400_000);
}

function weekday(date: string): string {
  return WEEK[new Date(toUTC(date)).getUTCDay()];
}

/** 11/21(토) */
export function formatShort(date: string): string {
  const [, m, d] = parts(date);
  return `${m}/${String(d).padStart(2, "0")}(${weekday(date)})`;
}

/** 2026년 11월 21일(토) */
export function formatLong(date: string): string {
  const [y, m, d] = parts(date);
  return `${y}년 ${m}월 ${d}일(${weekday(date)})`;
}

/** 11월 10일 */
export function formatMonthDay(date: string): string {
  const [, m, d] = parts(date);
  return `${m}월 ${d}일`;
}

export type DeadlineKind = "always" | "today" | "dday" | "closed";

export type DeadlineInfo = {
  kind: DeadlineKind;
  /** 남은 날수 (dday 일 때만 1 이상) */
  days: number;
};

/** PRD R4: 마감일이 없으면 상시, 오늘이면 오늘 마감, 지났으면 마감됨, 그 외 D-숫자 */
export function deadlineInfo(deadline: string | null, today: string): DeadlineInfo {
  if (!deadline) return { kind: "always", days: 0 };
  const days = daysBetween(today, deadline);
  if (days < 0) return { kind: "closed", days };
  if (days === 0) return { kind: "today", days: 0 };
  return { kind: "dday", days };
}

export function deadlineLabel(info: DeadlineInfo): string {
  switch (info.kind) {
    case "always":
      return "상시";
    case "today":
      return "오늘 마감";
    case "closed":
      return "마감됨";
    default:
      return `D-${info.days}`;
  }
}

/** 마감이 7일 이내인지 (눈에 띄는 색을 쓰는 기준) */
export const SOON_DAYS = 7;
export function isSoon(info: DeadlineInfo): boolean {
  return info.kind === "today" || (info.kind === "dday" && info.days <= SOON_DAYS);
}

/** PRD R3: 마지막 확인일로부터 90일이 지났으면 오래된 정보 */
export const STALE_DAYS = 90;
export function isStale(lastCheckedOn: string, today: string): boolean {
  return daysBetween(lastCheckedOn, today) > STALE_DAYS;
}
