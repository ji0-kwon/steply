"use client";

import Link from "next/link";
import { NATIONWIDE, regionShort, situationLabel } from "@/lib/constants";
import { matchDetail, type Program } from "@/lib/matching";
import { useStoredConditions } from "@/lib/use-stored-conditions";
import { Icon } from "./icons";

/**
 * "내 조건과 맞는 이유". 조건은 이 기기에만 있어서(PRD R7) 화면에서 계산한다.
 * 맞지 않는 것도 숨기지 않고 알려 준다. (공식 사이트에서 확인하도록)
 */
export function MatchReason({ program: p }: { program: Program }) {
  const conditions = useStoredConditions();

  if (!conditions) {
    return (
      <section className="rounded-2xl bg-soft p-4">
        <h2 className="text-[16px] font-extrabold leading-6">내 조건과 맞는지 볼까요?</h2>
        <p className="mt-1 text-[16px] leading-6 text-ink2">
          나이와 지역을 알려주면 이 지원이 나에게 맞는지 알려줘요.
        </p>
        <Link
          href="/"
          className="mt-2 inline-flex min-h-11 items-center gap-1 text-[16px] font-bold text-brand-ink underline underline-offset-4"
        >
          조건 알려주러 가기
          <Icon name="chevronRight" size={18} />
        </Link>
      </section>
    );
  }

  const d = matchDetail(p, conditions);
  const everywhere = p.region === NATIONWIDE;

  const lines: { ok: boolean; text: string }[] = [];
  if (d.age && d.region) {
    lines.push({
      ok: true,
      text: everywhere
        ? `만 ${conditions.age}세는 대상 나이예요. 전국 어디서나 신청할 수 있어요.`
        : `만 ${conditions.age}세, ${regionShort(conditions.region)}에 사는 분이라면 대상 나이와 지역에 맞아요.`,
    });
  } else {
    if (!d.age) {
      lines.push({
        ok: false,
        text: `만 ${conditions.age}세는 이 지원의 대상 나이(만 ${p.age_min}~${p.age_max}세)와 달라요.`,
      });
    }
    if (!d.region) {
      lines.push({
        ok: false,
        text: `내가 고른 지역(${regionShort(conditions.region)})은 이 지원의 지역(${regionShort(p.region)})과 달라요.`,
      });
    }
  }
  if (d.sharedTags.length > 0) {
    lines.push({
      ok: true,
      text: `고른 상황 중 ‘${d.sharedTags.map(situationLabel).join("’, ‘")}’에 도움이 돼요.`,
    });
  }

  const allOk = d.age && d.region;

  return (
    <section className={`rounded-2xl p-4 ${allOk ? "bg-ok-bg" : "bg-warn-bg"}`}>
      <h2 className="text-[16px] font-extrabold leading-6">
        {allOk ? "내 조건과 맞는 이유" : "내 조건과 조금 달라요"}
      </h2>
      <ul className="mt-2 flex flex-col gap-2">
        {lines.map((line) => (
          <li key={line.text} className="flex items-start gap-2 text-[16px] leading-6 text-ink">
            <Icon
              name={line.ok ? "check" : "info"}
              size={20}
              strokeWidth={line.ok ? 3 : 2.2}
              className={`mt-0.5 ${line.ok ? "text-ok-ink" : "text-warn-ink"}`}
            />
            {line.text}
          </li>
        ))}
      </ul>
      {!allOk ? (
        <p className="mt-2 text-[14px] leading-5 text-ink2">
          신청할 수 있는지는 공식 사이트에서 한 번 더 확인해 봐요.
        </p>
      ) : null}
    </section>
  );
}
