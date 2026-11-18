"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { clampAge, type Conditions, DEFAULT_CONDITIONS, toQueryString } from "@/lib/conditions";
import { AGE_MAX, AGE_MIN, BTN_PRIMARY, CHIP, CHIP_OFF, CHIP_ON, REGIONS, SITUATIONS, UNSURE } from "@/lib/constants";
import { saveConditions, useStoredConditions } from "@/lib/use-stored-conditions";
import { Icon } from "./icons";

/** 단계가 올라가는 작은 막대 그림. filled 만큼 연한 귤색 */
function StepBars({ filled }: { filled: 1 | 2 | 3 }) {
  const heights = [6, 11, 16];
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true" focusable="false" className="shrink-0">
      {heights.map((h, i) => (
        <rect
          key={h}
          x={1 + i * 7}
          y={17 - h}
          width="6"
          height={h}
          rx="1.5"
          className={i < filled ? "fill-brand-step2" : "fill-line"}
        />
      ))}
    </svg>
  );
}

/**
 * 홈의 조건 입력 폼. 입력한 값은 이 기기에만 저장하고(R7), 주소(?age=…)에 실어 목록 화면으로 보낸다.
 * 이미 저장된 조건이 있으면 그 값으로 시작한다.
 */
export function HomeForm() {
  const router = useRouter();
  const stored = useStoredConditions();
  const base = stored ?? DEFAULT_CONDITIONS;

  // 사용자가 바꾼 것만 draft 에 담고, 안 바꾼 것은 저장된 값(없으면 기본값)을 쓴다
  const [draft, setDraft] = useState<Partial<Conditions>>({});
  const [ageText, setAgeText] = useState<string | null>(null); // 나이를 직접 치는 중일 때만 값이 있다

  const age = draft.age ?? base.age;
  const region = draft.region ?? base.region;
  const tags = draft.tags ?? base.tags;

  function setAge(next: number) {
    setDraft((d) => ({ ...d, age: clampAge(next) }));
    setAgeText(null);
  }

  function toggleTag(value: string) {
    let next: string[];
    if (value === UNSURE) {
      next = tags.includes(UNSURE) ? [] : [UNSURE]; // '아직 모르겠어요'는 다른 선택과 함께 둘 수 없다
    } else if (tags.includes(value)) {
      next = tags.filter((t) => t !== value);
    } else {
      next = [...tags.filter((t) => t !== UNSURE), value];
    }
    setDraft((d) => ({ ...d, tags: next }));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const conditions: Conditions = { age: clampAge(age), region, tags };
    saveConditions(conditions);
    router.push(`/results?${toQueryString(conditions)}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <section
        aria-label="조건 입력"
        className="flex flex-col gap-[22px] rounded-3xl border border-line bg-surface p-5 shadow-[0_4px_16px_rgba(60,50,40,0.06)]"
      >
        <div className="flex items-start gap-2.5 rounded-[14px] bg-soft px-3.5 py-3">
          <Icon name="shield" size={22} className="mt-px text-ok-ink" />
          <p className="text-[15px] leading-[22px]">
            이 정보로 지원을 찾기만 해요. 이름이나 연락처는 묻지 않아요.
          </p>
        </div>

        {/* 나이 */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <StepBars filled={1} />
            <label htmlFor="age" className="text-[18px] font-extrabold leading-[26px]">
              나이
            </label>
            <span className="ml-auto text-[14px] leading-5 text-ink3">
              만 {AGE_MIN}~{AGE_MAX}세
            </span>
          </div>
          <div className="flex h-[68px] items-center justify-between rounded-[18px] border-[1.5px] border-edge bg-surface px-2.5">
            <button
              type="button"
              aria-label="나이 1살 줄이기"
              aria-disabled={age <= AGE_MIN}
              onClick={() => age > AGE_MIN && setAge(age - 1)}
              className="inline-flex size-12 items-center justify-center rounded-[14px] bg-soft text-ink aria-disabled:opacity-40"
            >
              <Icon name="minus" size={24} strokeWidth={2.6} />
            </button>
            <span className="inline-flex items-baseline gap-1">
              <input
                id="age"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={ageText ?? String(age)}
                aria-label="만 나이"
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
                  setAgeText(digits);
                  if (digits) setDraft((d) => ({ ...d, age: Number(digits) }));
                }}
                onBlur={() => setAge(ageText ? Number(ageText) : age)}
                className="w-14 bg-transparent p-0 text-center text-[30px] font-extrabold leading-9"
              />
              <span className="text-[18px] font-bold">세</span>
            </span>
            <button
              type="button"
              aria-label="나이 1살 늘리기"
              aria-disabled={age >= AGE_MAX}
              onClick={() => age < AGE_MAX && setAge(age + 1)}
              className="inline-flex size-12 items-center justify-center rounded-[14px] bg-soft text-ink aria-disabled:opacity-40"
            >
              <Icon name="plus" size={24} strokeWidth={2.6} />
            </button>
          </div>
        </div>

        {/* 지역 */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <StepBars filled={2} />
            <label htmlFor="region" className="text-[18px] font-extrabold leading-[26px]">
              지역
            </label>
            <span className="ml-auto text-[14px] leading-5 text-ink3">시·도</span>
          </div>
          <div className="relative">
            <select
              id="region"
              value={region}
              onChange={(e) => setDraft((d) => ({ ...d, region: e.target.value }))}
              className="h-14 w-full appearance-none rounded-2xl border-[1.5px] border-edge bg-surface pl-4 pr-12 text-[17px] font-bold leading-6 text-ink"
            >
              {REGIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <Icon
              name="chevronDown"
              size={22}
              strokeWidth={2.4}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
            />
          </div>
        </div>

        {/* 상황 */}
        <fieldset className="flex min-w-0 flex-col gap-3">
          {/* fieldset 안의 legend 는 flex 간격(gap)이 적용되지 않아서, 다른 구역의 제목-내용 간격(12px)과 같게 직접 띄운다 */}
          <legend className="mb-3 flex w-full items-center gap-2.5">
            <StepBars filled={3} />
            <span className="text-[18px] font-extrabold leading-[26px]">지금 상황</span>
            <span className="ml-auto text-[14px] font-normal leading-5 text-ink3">
              여러 개 골라도 돼요
            </span>
          </legend>
          <div className="flex flex-wrap gap-x-2 gap-y-2.5">
            {SITUATIONS.map((s) => {
              const on = tags.includes(s.value);
              return (
                <button
                  key={s.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleTag(s.value)}
                  className={`${CHIP} ${on ? CHIP_ON : CHIP_OFF}`}
                >
                  {on ? <Icon name="check" size={18} strokeWidth={3} className="text-brand-ink" /> : null}
                  {s.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </section>

      <div className="flex flex-col gap-2.5">
        <button
          type="submit"
          className={`${BTN_PRIMARY} w-full text-[18px]`}
        >
          맞는 지원 찾기
          <Icon name="arrowRight" size={20} strokeWidth={2.4} />
        </button>
        <p className="text-center text-[14px] leading-[22px] text-ink3">
          입력하지 않아도 눌러볼 수 있어요.
          <br />
          알려줄수록 더 정확해져요.
        </p>
        <Link
          href="/browse"
          className="flex h-12 items-center justify-center gap-1.5 text-[16px] font-bold leading-6 underline underline-offset-4"
        >
          분야별로 둘러보기
          <Icon name="chevronRight" size={18} strokeWidth={2.4} />
        </Link>
      </div>
    </form>
  );
}
