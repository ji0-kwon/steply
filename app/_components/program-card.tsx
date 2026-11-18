import Link from "next/link";
import { CATEGORY_PILL, categoryByKey, regionShort } from "@/lib/constants";
import type { Program } from "@/lib/matching";
import { deadlineInfo, formatShort, isStale } from "@/lib/time";
import { DeadlineBadge } from "./deadline-badge";
import { Icon } from "./icons";
import { SaveButton } from "./save-button";

/** 제도 카드. 제목을 누르면 상세로 가고, 카드 어디를 눌러도 같은 곳으로 간다. 저장 버튼만 따로 동작한다. */
export function ProgramCard({
  program: p,
  saved,
  today,
}: {
  program: Program;
  saved: boolean;
  today: string;
}) {
  const info = deadlineInfo(p.deadline, today);
  const category = categoryByKey(p.category);
  const closed = info.kind === "closed";
  const stale = isStale(p.last_checked_on, today); // R3

  let deadlineText = "상시 신청";
  if (p.deadline && info.kind === "closed") deadlineText = `${formatShort(p.deadline)}에 마감됐어요`;
  else if (p.deadline) deadlineText = `${formatShort(p.deadline)}까지`;

  return (
    <article
      className={`relative flex w-full flex-col gap-2 rounded-[20px] border border-line px-4 pb-2 pt-4 shadow-[0_2px_10px_rgba(60,50,40,0.06)] transition-shadow md:hover:shadow-[0_6px_20px_rgba(60,50,40,0.12)] ${
        closed ? "bg-soft" : "bg-surface"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        {category ? (
          <span className={CATEGORY_PILL}>
            <Icon name={category.icon} size={16} className="text-brand-ink" />
            {category.key}
          </span>
        ) : (
          <span />
        )}
        <DeadlineBadge info={info} />
      </div>

      <h3 className="text-[18px] font-bold leading-[26px] tracking-[-0.01em] text-ink">
        <Link
          href={`/programs/${p.id}`}
          className="after:absolute after:inset-0 after:rounded-[20px] after:content-['']"
        >
          {p.is_sample ? <span className="text-ink3">[샘플] </span> : null}
          {p.name}
        </Link>
      </h3>

      <p className="text-[16px] leading-6 text-ink2">{p.summary}</p>

      <ul className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[14px] font-medium leading-5 text-ink3">
        <li className="inline-flex items-center gap-1.5">
          <Icon name="user" size={16} strokeWidth={2} />만 {p.age_min}~{p.age_max}세
        </li>
        <li className="inline-flex items-center gap-1.5">
          <Icon name="pin" size={16} strokeWidth={2} />
          {regionShort(p.region)}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <Icon name="calendar" size={16} strokeWidth={2} />
          {deadlineText}
        </li>
      </ul>

      {stale ? (
        <p className="flex items-start gap-1.5 text-[14px] font-medium leading-5 text-warn-ink">
          <Icon name="alert" size={16} className="mt-0.5" />
          확인한 지 오래됐어요. 신청 전에 공식 사이트에서 다시 봐요.
        </p>
      ) : null}

      <div className="mt-auto flex items-center justify-between border-t border-line pt-1">
        <span className="text-[14px] leading-5 text-ink3">기준일 {p.as_of_date}</span>
        <div className="relative z-10">
          <SaveButton programId={p.id} programName={p.name} initialSaved={saved} />
        </div>
      </div>
    </article>
  );
}
