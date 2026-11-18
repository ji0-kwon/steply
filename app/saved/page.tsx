import Link from "next/link";
import { Suspense } from "react";
import { BTN_PRIMARY } from "@/lib/constants";
import { sortPrograms } from "@/lib/matching";
import { getSavedPrograms, getToday } from "@/lib/programs";
import { deadlineInfo } from "@/lib/time";
import { ExampleBanner } from "../_components/example-banner";
import { Icon } from "../_components/icons";
import { ProgramCard } from "../_components/program-card";
import { ListSkeleton } from "../_components/skeletons";
import { TabShell } from "../_components/tab-shell";

export default function SavedPage() {
  return (
    <TabShell>
      <main id="main" tabIndex={-1} className="focus:outline-none flex flex-1 flex-col gap-4 px-5 pb-8 pt-6 md:gap-5 md:px-8 md:pb-14 md:pt-10">
        <Suspense
          fallback={
            <>
              <h1 className="text-[28px] font-extrabold leading-[38px] tracking-[-0.02em] md:text-[36px] md:leading-[48px]">저장한 지원</h1>
              <ListSkeleton count={2} />
            </>
          }
        >
          <SavedList />
        </Suspense>
      </main>
    </TabShell>
  );
}

async function SavedList() {
  const today = await getToday();
  const saved = sortPrograms(await getSavedPrograms(), today, "deadline");

  // 마감이 지난 것은 아래 따로 모아 보여 준다 (sortPrograms 가 이미 맨 뒤로 보냈다)
  const open = saved.filter((p) => deadlineInfo(p.deadline, today).kind !== "closed");
  const closed = saved.filter((p) => deadlineInfo(p.deadline, today).kind === "closed");

  return (
    <>
      <section className="flex flex-col gap-1.5">
        <div className="flex items-baseline gap-2">
          <h1 className="text-[28px] font-extrabold leading-[38px] tracking-[-0.02em] md:text-[36px] md:leading-[48px]">저장한 지원</h1>
          <span className="text-[18px] font-bold leading-6 text-ink3">{saved.length}개</span>
        </div>
        {saved.length > 0 ? (
          <p className="text-[16px] leading-[26px] text-ink2">마감이 가까운 순서로 보여줘요.</p>
        ) : null}
      </section>

      {saved.length === 0 ? (
        <section className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-10 text-center">
          <Icon name="bookmark" size={32} className="text-ink2" />
          <h2 className="text-[20px] font-extrabold leading-7">아직 저장한 지원이 없어요</h2>
          <p className="text-[16px] leading-6 text-ink2">
            마음에 드는 지원을 저장해 두면, 여기서 마감일을 한눈에 볼 수 있어요.
          </p>
          <div className="mt-2 flex w-full flex-col gap-2">
            <Link
              href="/"
              className={BTN_PRIMARY}
            >
              맞는 지원 찾기
            </Link>
            <Link
              href="/browse"
              className="inline-flex h-12 items-center justify-center text-[16px] font-bold underline underline-offset-4"
            >
              분야별로 둘러보기
            </Link>
          </div>
        </section>
      ) : null}

      {open.length > 0 ? (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {open.map((p) => (
            <li key={p.id} className="flex">
              <ProgramCard program={p} saved today={today} />
            </li>
          ))}
        </ul>
      ) : null}

      {closed.length > 0 ? (
        <section className="mt-2 flex flex-col gap-3">
          <h2 className="text-[16px] font-extrabold leading-6">마감된 지원 {closed.length}개</h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {closed.map((p) => (
              <li key={p.id} className="flex">
                <ProgramCard program={p} saved today={today} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {saved.some((p) => p.is_sample) ? <ExampleBanner className="px-0" /> : null}
    </>
  );
}
