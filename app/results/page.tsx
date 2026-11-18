import Link from "next/link";
import { Suspense } from "react";
import { firstParam, parseSearchParams, toQueryString } from "@/lib/conditions";
import { BTN_PRIMARY, CHIP, CHIP_OFF, CHIP_ON, NATIONWIDE, regionShort, situationLabel } from "@/lib/constants";
import { type SortMode, sortPrograms } from "@/lib/matching";
import { getMatchingPrograms, getSavedIds, getToday } from "@/lib/programs";
import { ExampleBanner } from "../_components/example-banner";
import { Icon } from "../_components/icons";
import { ProgramCard } from "../_components/program-card";
import { ListSkeleton } from "../_components/skeletons";
import { TabShell } from "../_components/tab-shell";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ResultsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <TabShell>
      <main id="main" tabIndex={-1} className="focus:outline-none flex flex-1 flex-col gap-4 px-5 pb-8 pt-5 md:gap-5 md:px-8 md:pb-14 md:pt-10">
        {/* 주소의 검색어는 요청이 와야 알 수 있어서 Suspense 안에서 읽는다 */}
        <Suspense
          fallback={
            <>
              <p className="text-[15px] font-extrabold leading-[22px] text-brand-ink">나에게 맞는 지원</p>
              <ListSkeleton />
            </>
          }
        >
          <Results searchParams={searchParams} />
        </Suspense>
      </main>
    </TabShell>
  );
}


async function Results({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const conditions = parseSearchParams(sp);
  const sort: SortMode = firstParam(sp.sort) === "category" ? "category" : "deadline";

  const today = await getToday();
  const [found, savedIds] = await Promise.all([getMatchingPrograms(conditions), getSavedIds()]);
  const programs = sortPrograms(found, today, sort, conditions);

  const conditionChips = [
    `만 ${conditions.age}세`,
    regionShort(conditions.region),
    ...conditions.tags.map(situationLabel),
  ];

  return (
    <>
      <section className="flex flex-col gap-1.5">
        <p className="text-[15px] font-extrabold leading-[22px] text-brand-ink">나에게 맞는 지원</p>
        <h1 className="text-balance text-[26px] font-extrabold leading-[36px] tracking-[-0.02em] md:text-[34px] md:leading-[46px]">
          {programs.length > 0
            ? `받을 수 있는 지원을 ${programs.length}개 찾았어요`
            : "딱 맞는 지원을 아직 못 찾았어요"}
        </h1>
      </section>

      <section aria-label="내가 고른 조건" className="flex flex-col gap-2">
        <p className="text-[14px] leading-5 text-ink3">내가 고른 조건 · 눌러서 바꿀 수 있어요</p>
        <ul className="flex flex-wrap gap-2">
          {conditionChips.map((label) => (
            <li key={label}>
              <Link href="/" className={`${CHIP} ${CHIP_OFF}`}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {programs.length > 0 ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[15px] font-bold leading-5 text-ink2">결과 {programs.length}개</span>
            <div role="group" aria-label="정렬" className="flex gap-2">
              <Link
                href={`/results?${toQueryString(conditions)}`}
                aria-current={sort === "deadline" ? "true" : undefined}
                className={`${CHIP} ${sort === "deadline" ? CHIP_ON : CHIP_OFF}`}
              >
                {sort === "deadline" ? <Icon name="check" size={16} strokeWidth={3} className="text-brand-ink" /> : null}
                마감 임박순
              </Link>
              <Link
                href={`/results?${toQueryString(conditions, { sort: "category" })}`}
                aria-current={sort === "category" ? "true" : undefined}
                className={`${CHIP} ${sort === "category" ? CHIP_ON : CHIP_OFF}`}
              >
                {sort === "category" ? <Icon name="check" size={16} strokeWidth={3} className="text-brand-ink" /> : null}
                분야순
              </Link>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {programs.map((p) => (
              <li key={p.id} className="flex">
                <ProgramCard program={p} saved={savedIds.has(p.id)} today={today} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <section className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-10 text-center">
          <Icon name="search" size={32} className="text-ink2" />
          <h2 className="text-[20px] font-extrabold leading-7">조건에 맞는 지원이 없어요</h2>
          <p className="text-[16px] leading-6 text-ink2">
            조건을 조금 바꿔 보거나, 전국 어디서나 받을 수 있는 지원을 먼저 볼 수 있어요.
          </p>
          <div className="mt-2 flex w-full flex-col gap-2">
            {conditions.region !== NATIONWIDE ? (
              <Link
                href={`/results?${toQueryString({ ...conditions, region: NATIONWIDE })}`}
                className={BTN_PRIMARY}
              >
                전국 공통 지원 보기
              </Link>
            ) : null}
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center text-[16px] font-bold underline underline-offset-4"
            >
              조건 다시 고르기
            </Link>
          </div>
        </section>
      )}

      <Link
        href="/browse"
        className="flex h-12 items-center justify-center gap-1.5 text-[16px] font-bold underline underline-offset-4"
      >
        분야별로 둘러보기
        <Icon name="chevronRight" size={18} strokeWidth={2.4} />
      </Link>

      {/* 가상 샘플이 섞여 있을 때만 안내한다 (실제 데이터만 있으면 나오지 않는다) */}
      {programs.some((p) => p.is_sample) ? <ExampleBanner className="px-0" /> : null}
    </>
  );
}
