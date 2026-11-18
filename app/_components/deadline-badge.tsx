import { type DeadlineInfo, deadlineLabel, isSoon } from "@/lib/time";
import { Icon } from "./icons";

/** 마감 표시 (D-3 · 상시 · 오늘 마감 · 마감됨). 색만으로 뜻을 전하지 않고 글자도 함께 보여 준다 */
export function DeadlineBadge({
  info,
  withSoonNote = false,
}: {
  info: DeadlineInfo;
  /** 상세 화면처럼 자리가 넉넉할 때: 7일 이내면 "D-3 · 마감 임박" 으로 보여 준다 */
  withSoonNote?: boolean;
}) {
  const note = withSoonNote && info.kind === "dday" && isSoon(info) ? " · 마감 임박" : "";
  let style = "border border-edge bg-surface text-ink2"; // 여유 있는 D-숫자
  if (info.kind === "always") style = "bg-soft text-ink2";
  else if (info.kind === "closed") style = "bg-soft text-ink3";
  // 7일 이내: 채운 면이 아니라 브랜드색 윤곽선. 채운 브랜드색은 "눌러야 하는 버튼"만 쓴다
  else if (isSoon(info)) style = "border border-brand-ink bg-brand-tint text-brand-ink";

  return (
    <span
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[14px] font-extrabold leading-5 ${style}`}
    >
      {info.kind === "always" ? <Icon name="infinity" size={18} /> : null}
      {/* 마감 임박은 색만이 아니라 시계 아이콘으로도 알린다 */}
      {isSoon(info) ? <Icon name="clock" size={16} /> : null}
      {isSoon(info) && !note ? <span className="sr-only">마감 임박, </span> : null}
      {deadlineLabel(info)}
      {note}
    </span>
  );
}
