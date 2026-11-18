import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATEGORIES, CATEGORY_TILE, CHIP, CHIP_OFF, CHIP_ON, categoryBySlug } from "@/lib/constants";
import { sortPrograms } from "@/lib/matching";
import { getProgramsByCategory, getSavedIds, getToday } from "@/lib/programs";
import { ExampleBanner } from "../../_components/example-banner";
import { Icon } from "../../_components/icons";
import { ProgramCard } from "../../_components/program-card";
import { ListSkeleton } from "../../_components/skeletons";
import { TabShell } from "../../_components/tab-shell";

type Params = Promise<{ category: string }>;

export default function CategoryPage({ params }: { params: Params }) {
  return (
    <TabShell>
      <div className="flex h-14 flex-none items-center px-3 md:px-6">
        <Link
          href="/browse"
          aria-label="분야 고르기로"
          className="inline-flex size-11 items-center justify-center rounded-[14px] text-ink"
        >
          <Icon name="chevronLeft" size={26} strokeWidth={2.4} />
        </Link>
      </div>
      <main id="main" tabIndex={-1} className="focus:outline-none flex flex-1 flex-col gap-4 px-5 pb-8 md:gap-5 md:px-8 md:pb-14">
        {/* 주소의 분야 이름은 요청이 와야 알 수 있어서 Suspense 안에서 읽는다 */}
        <Suspense fallback={<ListSkeleton />}>
          <CategoryList params={params} />
        </Suspense>
      </main>
    </TabShell>
  );
}


async function CategoryList({ params }: { params: Params }) {
  const { category: slug } = await params;
  const current = slug === "all" ? null : categoryBySlug(slug);
  if (slug !== "all" && !current) notFound();

  const today = await getToday();
  const [found, savedIds] = await Promise.all([getProgramsByCategory(current?.key), getSavedIds()]);
  const programs = sortPrograms(found, today, "deadline");

  return (
    <>
      <section className="flex items-center gap-3">
        <span className={CATEGORY_TILE}>
          <Icon name={current ? current.icon : "grid"} size={28} strokeWidth={2} />
        </span>
        <div className="flex flex-col">
          <h1 className="text-[26px] font-extrabold leading-[34px] tracking-[-0.02em] md:text-[34px] md:leading-[44px]">
            {current ? current.key : "전체"}
          </h1>
          <span className="text-[14px] leading-5 text-ink3">지원 {programs.length}개</span>
        </div>
      </section>

      <nav
        aria-label="분야 고르기"
        className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-2 -my-1.5 md:mx-0 md:my-0 md:py-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        <Link
          href="/browse/all"
          aria-current={current ? undefined : "true"}
          className={`${CHIP} ${current ? CHIP_OFF : CHIP_ON}`}
        >
          {current ? null : <Icon name="check" size={18} strokeWidth={3} />}
          전체
        </Link>
        {CATEGORIES.map((c) => {
          const on = current?.key === c.key;
          return (
            <Link
              key={c.key}
              href={`/browse/${c.slug}`}
              aria-current={on ? "true" : undefined}
              className={`${CHIP} ${on ? CHIP_ON : CHIP_OFF}`}
            >
              {/* 선택됐는지는 색만이 아니라 체크 아이콘으로도 알린다 */}
              <Icon name={on ? "check" : c.icon} size={18} strokeWidth={on ? 3 : 2.2} />
              {c.key}
            </Link>
          );
        })}
      </nav>

      <p className="flex items-center gap-1.5 text-[14px] font-bold leading-5 text-ink3">
        <Icon name="clock" size={16} strokeWidth={2} />
        마감이 가까운 순서
      </p>

      {programs.length > 0 ? (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {programs.map((p) => (
            <li key={p.id} className="flex">
              <ProgramCard program={p} saved={savedIds.has(p.id)} today={today} />
            </li>
          ))}
        </ul>
      ) : (
        <section className="rounded-3xl border border-line bg-surface px-6 py-10 text-center">
          <h2 className="text-[20px] font-extrabold leading-7">아직 이 분야의 지원이 없어요</h2>
          <p className="mt-1 text-[16px] leading-6 text-ink2">다른 분야를 먼저 둘러봐요.</p>
          <Link
            href="/browse/all"
            className="mt-3 inline-flex min-h-11 items-center text-[16px] font-bold underline underline-offset-4"
          >
            전체 지원 보기
          </Link>
        </section>
      )}

      {programs.some((p) => p.is_sample) ? <ExampleBanner className="px-0" /> : null}
    </>
  );
}
