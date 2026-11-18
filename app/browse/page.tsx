import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, CATEGORY_TILE } from "@/lib/constants";
import { getCategoryCounts } from "@/lib/programs";
import { Icon } from "../_components/icons";
import { TilesSkeleton } from "../_components/skeletons";
import { TabShell } from "../_components/tab-shell";

export default function BrowsePage() {
  return (
    <TabShell>
      <main id="main" tabIndex={-1} className="focus:outline-none flex flex-1 flex-col gap-6 px-5 pb-7 pt-6 md:gap-8 md:px-8 md:pb-14 md:pt-10">
        <section className="flex flex-col gap-1.5">
          <h1 className="text-[28px] font-extrabold leading-[38px] tracking-[-0.02em] md:text-[36px] md:leading-[48px]">
            분야별로 둘러보기
          </h1>
          <p className="text-[16px] leading-[26px] text-ink2">관심 가는 분야부터 눌러봐요.</p>
        </section>

        <Suspense fallback={<TilesSkeleton />}>
          <CategoryTiles />
        </Suspense>

        <Link
          href="/"
          className="flex h-12 items-center justify-center gap-1.5 text-[16px] font-bold underline underline-offset-4"
        >
          나이·지역으로 맞는 지원 찾기
          <Icon name="chevronRight" size={18} strokeWidth={2.4} />
        </Link>
      </main>
    </TabShell>
  );
}

async function CategoryTiles() {
  const counts = await getCategoryCounts();
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {CATEGORIES.map((c) => (
        <li key={c.key} className="flex">
          <Link
            href={`/browse/${c.slug}`}
            className="flex min-h-[164px] w-full flex-col justify-between gap-3.5 rounded-[20px] border border-line bg-surface p-4 shadow-[0_2px_10px_rgba(60,50,40,0.06)] transition-shadow md:min-h-[200px] md:p-5 md:hover:shadow-[0_6px_20px_rgba(60,50,40,0.12)]"
          >
            <span className="flex items-center justify-between">
              <span className={CATEGORY_TILE}>
                <Icon name={c.icon} size={28} strokeWidth={2} />
              </span>
              <Icon name="chevronRight" size={20} strokeWidth={2.4} className="text-ink3" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[20px] font-extrabold leading-7">{c.key}</span>
              <span className="text-[14px] leading-5 text-ink3">지원 {counts[c.key] ?? 0}개</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
