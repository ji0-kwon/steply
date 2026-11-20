import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { findAllowed } from "@/data/programs";
import { withNext } from "@/lib/auth/redirect";
import { getSaved } from "@/lib/saved/queries";
import { loadProgram, type Program } from "@/lib/welfare/client";
import { ProgramCard } from "@/components/program-card";
import { RetryButton } from "@/components/retry-button";
import { SaveControl } from "@/components/save-control";
import { Banner } from "@/components/ui/Banner";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "내 목록 · steply" };

export default function SavedPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 break-keep px-4 py-10 md:px-6 md:py-16">
      {/* 로그인 상태와 저장 목록은 요청 시점에 읽는 값이라 Suspense 안에서 읽는다. */}
      <Suspense
        fallback={
          <EmptyState tone="loading" headingLevel={1} title="내 목록을 불러오고 있어요" description="잠시만요…" />
        }
      >
        <SavedBody />
      </Suspense>
    </main>
  );
}

async function SavedBody() {
  const saved = await getSaved();

  // 로그인하지 않았으면 로그인 화면으로 보내고, 로그인하면 이 화면으로 돌아온다.
  if (saved.status === "anon") redirect(withNext("/login", "/saved"));

  if (saved.status === "error") {
    return (
      <EmptyState
        tone="error"
        headingLevel={1}
        title="지금은 내 목록을 불러오지 못했어요"
        description="잠시 뒤에 다시 해볼까?"
        action={<RetryButton />}
      />
    );
  }

  // 허용 목록에 없는 ID는 보여 주지 않는다(저장된 기록은 그대로 둔다).
  const ids = saved.ids.filter((id) => findAllowed(id));

  if (ids.length === 0) {
    return (
      <EmptyState
        headingLevel={1}
        title="아직 담은 제도가 없어요"
        description="마음에 드는 제도를 저장해 두면 여기서 다시 볼 수 있어요. 하나 담아볼까?"
        action={
          <Link href="/" className={buttonStyles()}>
            제도 찾아보기
          </Link>
        }
      />
    );
  }

  const loaded = await Promise.all(ids.map((id) => loadProgram(id)));
  const programs = loaded.filter((p): p is Program => p !== null);

  if (programs.length === 0) {
    return (
      <EmptyState
        tone="error"
        headingLevel={1}
        title="지금은 제도를 불러오지 못했어요"
        description="저장해 둔 건 그대로 있어요. 잠시 뒤에 다시 해볼까?"
        action={<RetryButton />}
      />
    );
  }

  return (
    <>
      <h1 className="text-h2 text-text-primary md:text-h1">내 목록</h1>
      <p className="mt-2 text-body-1 text-text-secondary">저장해 둔 제도를 모아 봤어요.</p>

      {programs.length < ids.length && (
        <Banner
          tone="warning"
          className="mt-4"
          action={<RetryButton variant="tertiary">다시 불러올까?</RetryButton>}
        >
          일부 제도는 지금 불러오지 못했어요. 저장해 둔 건 그대로 있어요.
        </Banner>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {programs.map((p) => (
          <li key={p.id}>
            <ProgramCard
              program={p}
              href={`/programs/${p.id}?from=saved`}
              action={
                <SaveControl
                  saved={saved}
                  programId={p.id}
                  programName={p.name}
                  here="/saved"
                  linkClassName="-ml-4 md:ml-0"
                />
              }
            />
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <Link href="/" className={buttonStyles({ variant: "secondary" })}>
          제도 더 찾아보기
        </Link>
      </div>

      <p className="mt-12 text-caption text-text-tertiary">
        제도 정보 출처: 복지로 공공데이터(한국사회보장정보원). 신청하기 전에 공식 안내를 꼭 확인해 주세요.
      </p>
    </>
  );
}
