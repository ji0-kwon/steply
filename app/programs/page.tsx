import { Suspense } from "react";
import Link from "next/link";
import { AGES, GOALS, parseAge, parseGoal } from "@/lib/choices";
import { programsFor } from "@/data/programs";
import { loadPrograms, type Program } from "@/lib/welfare/client";
import { getSaved } from "@/lib/saved/queries";
import { SaveControl } from "@/components/save-control";
import { ProgramCard } from "@/components/program-card";
import { StorySection } from "@/components/story-section";
import { RetryButton } from "@/components/retry-button";
import { Badge } from "@/components/ui/Badge";
import { Banner } from "@/components/ui/Banner";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { MinLoading } from "@/components/min-loading";

export const metadata = { title: "맞는 제도 · steply" };

const loading = (
  <EmptyState tone="loading" headingLevel={1} title="맞는 제도를 찾고 있어요" description="잠시만요…" />
);

export default function ProgramsPage({ searchParams }: PageProps<"/programs">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 break-keep px-4 py-10 md:px-6 md:py-16">
      {/* 주소(?age=&goal=)와 제도 정보는 요청 시점에 읽는 값이라 Suspense 안에서 읽는다. */}
      <Suspense fallback={loading}>
        <ProgramsBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ProgramsBody({ searchParams }: { searchParams: PageProps<"/programs">["searchParams"] }) {
  const sp = await searchParams;
  // 주소의 값은 믿지 않는다. 목록에 없는 값이면 고르지 않은 것으로 본다.
  const age = parseAge(sp.age);
  const goal = parseGoal(sp.goal);

  if (!age || !goal) {
    return (
      <EmptyState
        headingLevel={1}
        title="먼저 두 가지를 골라 볼까?"
        description="나이대와 하고 싶은 것을 고르면 맞는 제도를 보여 줄게요."
        action={
          <Link href="/" className={buttonStyles()}>
            고르러 가기
          </Link>
        }
      />
    );
  }

  const ageLabel = AGES.find((a) => a.value === age)!.label;
  const goalLabel = GOALS.find((g) => g.value === goal)!.label;
  const allowed = programsFor(age, goal);

  if (allowed.length === 0) {
    return (
      <EmptyState
        headingLevel={1}
        title="아직 딱 맞는 걸 못 찾았어요"
        description="다른 걸 골라서 다시 볼까?"
        action={
          <Link href="/" className={buttonStyles()}>
            다시 고르기
          </Link>
        }
      />
    );
  }

  const [saved, loaded] = await Promise.all([
    getSaved(),
    loadPrograms(allowed.map((a) => a.id)),
  ]);
  const programs = loaded.filter((p): p is Program => p !== null);
  const here = `/programs?age=${age}&goal=${goal}`;

  if (programs.length === 0) {
    return (
      <EmptyState
        tone="error"
        headingLevel={1}
        title="지금은 제도를 불러오지 못했어요"
        description="잠시 뒤에 다시 해볼까?"
        action={<RetryButton />}
      />
    );
  }

  // 제도를 찾았을 때만, "맞는 제도 보기"를 누른 순간부터 3초 동안 안내를 보여 준다.
  // 고른 값이 없거나 맞는 제도가 없거나 불러오지 못했으면 위에서 바로 알려 준다.
  return (
    <MinLoading ms={3000} fallback={loading}>
      <h1 className="text-h2 text-text-primary md:text-h1">맞는 제도를 찾아봤어요</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge>{ageLabel}</Badge>
        <Badge>{goalLabel}</Badge>
        <Link href="/" className={buttonStyles({ variant: "tertiary" })}>
          다시 고르기
        </Link>
      </div>
      <p className="mt-2 text-body-1 text-text-secondary">
        안내드린 제도는 이거예요. 마음에 드는 걸 먼저 눌러봐요.
      </p>

      {programs.length < allowed.length && (
        <Banner
          tone="warning"
          className="mt-4"
          action={<RetryButton variant="tertiary">다시 불러올까?</RetryButton>}
        >
          일부 제도는 지금 불러오지 못했어요.
        </Banner>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {programs.map((p) => (
          <li key={p.id}>
            <ProgramCard
              program={p}
              href={`/programs/${p.id}?age=${age}&goal=${goal}`}
              action={
                <SaveControl
                  saved={saved}
                  programId={p.id}
                  programName={p.name}
                  here={here}
                  linkClassName="-ml-5"
                />
              }
            />
          </li>
        ))}
      </ul>

      <StorySection goal={goal} />

      <p className="mt-12 text-caption text-text-tertiary">
        제도 정보 출처: 복지로 공공데이터(한국사회보장정보원). 신청하기 전에 공식 안내를 꼭 확인해 주세요.
      </p>
    </MinLoading>
  );
}
