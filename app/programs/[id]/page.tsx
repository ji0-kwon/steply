import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { parseAge, parseGoal } from "@/lib/choices";
import { findAllowed } from "@/data/programs";
import { loadProgram } from "@/lib/welfare/client";
import { getSaved } from "@/lib/saved/queries";
import { SaveControl } from "@/components/save-control";
import { toTelHref } from "@/lib/welfare/safe-link";
import { formatKoDate } from "@/lib/format";
import { RetryButton } from "@/components/retry-button";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "제도 자세히 · steply" };

export default function ProgramPage({ params, searchParams }: PageProps<"/programs/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 break-keep px-4 py-10 md:px-6 md:py-16">
      {/* 주소의 값과 제도 정보는 요청 시점에 읽는 값이라 Suspense 안에서 읽는다. */}
      <Suspense
        fallback={
          <EmptyState tone="loading" headingLevel={1} title="제도 정보를 불러오고 있어요" description="잠시만요…" />
        }
      >
        <ProgramBody params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const linkClass =
  "inline-flex min-h-11 items-center font-bold text-primary-hover underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

// API가 "지원대상의 내용을 참고해 주세요"처럼 다른 칸을 가리키기만 하는 문장을 줄 때는 따로 보여 주지 않는다.
const POINTER_ONLY = /^지원대상의 내용을 참고/;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-h3 text-text-primary">{title}</h2>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}

async function ProgramBody({
  params,
  searchParams,
}: {
  params: PageProps<"/programs/[id]">["params"];
  searchParams: PageProps<"/programs/[id]">["searchParams"];
}) {
  const { id } = await params;
  // 허용 목록에 없는 주소는 API를 부르지 않고 "찾을 수 없는 제도예요"를 보여 준다.
  if (!findAllowed(id)) notFound();

  const sp = await searchParams;
  const age = parseAge(sp.age);
  const goal = parseGoal(sp.goal);
  const fromSaved = sp.from === "saved";
  const hasChoice = age && goal;
  const backHref = fromSaved ? "/saved" : hasChoice ? `/programs?age=${age}&goal=${goal}` : "/";
  const backLabel = fromSaved
    ? "내 목록으로 돌아가기"
    : hasChoice
      ? "목록으로 돌아가기"
      : "처음으로 돌아가기";
  // 로그인 뒤에 이 화면으로 돌아오기 위한 주소
  const here = fromSaved
    ? `/programs/${id}?from=saved`
    : hasChoice
      ? `/programs/${id}?age=${age}&goal=${goal}`
      : `/programs/${id}`;
  const back = (
    <Link href={backHref} className={buttonStyles({ variant: "tertiary", className: "-ml-4 md:-ml-5" })}>
      <span aria-hidden>←</span>
      {backLabel}
    </Link>
  );

  const [program, saved] = await Promise.all([loadProgram(id), getSaved()]);
  if (!program) {
    return (
      <>
        {back}
        <EmptyState
          tone="error"
          headingLevel={1}
          className="mt-4"
          title="지금은 제도를 불러오지 못했어요"
          description="잠시 뒤에 다시 해볼까?"
          action={<RetryButton />}
        />
      </>
    );
  }

  const showCriteria = program.criteria && !POINTER_ONLY.test(program.criteria);

  return (
    <>
      {back}
      <h1 className="mt-4 text-h2 text-text-primary md:text-h1">{program.name}</h1>
      <div className="mt-2">
        <Badge>{program.agency}</Badge>
      </div>
      <p className="mt-4 whitespace-pre-line text-body-1 text-text-secondary">{program.overview}</p>

      <div className="mt-6 flex flex-col gap-2">
        <a
          href={program.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({ size: "lg", className: "w-full md:w-auto md:self-start" })}
        >
          공식 사이트 바로가기
          <span className="sr-only"> (새 창에서 열려요)</span>
        </a>
        <p className="text-caption text-text-tertiary">복지로의 안내 페이지가 새 창에서 열려요.</p>
      </div>
      <div className="mt-4">
        <SaveControl
          saved={saved}
          programId={program.id}
          programName={program.name}
          here={here}
          linkClassName="-ml-4 md:-ml-5"
        />
      </div>

      <Section title="누구를 위한 제도예요?">
        <p className="whitespace-pre-line text-body-1 text-text-primary">{program.target}</p>
        {showCriteria && (
          <p className="whitespace-pre-line text-body-2 text-text-secondary">{program.criteria}</p>
        )}
      </Section>

      <Section title="무엇을 받을 수 있어요?">
        <p className="whitespace-pre-line text-body-1 text-text-primary">{program.benefit}</p>
      </Section>

      <Section title="신청은 어떻게 해요?">
        {program.steps.length > 0 ? (
          <ol className="flex flex-col gap-2">
            {program.steps.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-body-1 text-text-primary">
                <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-circle bg-secondary-soft text-caption font-bold text-text-primary">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-body-1 text-text-secondary">신청 방법은 공식 사이트에서 확인해 주세요.</p>
        )}
        {(program.contacts.length > 0 || program.phone) && (
          <div className="flex flex-col">
            <p className="text-label text-text-secondary">문의</p>
            {(program.contacts.length > 0
              ? program.contacts
              : [{ label: "대표 연락처", value: program.phone }]
            ).map((c) => {
              const tel = toTelHref(c.value);
              return (
                <p key={`${c.label}-${c.value}`} className="flex flex-wrap items-center gap-x-2 text-body-1 text-text-primary">
                  <span>{c.label}</span>
                  {tel ? (
                    <a href={tel} className={linkClass}>
                      {c.value}
                    </a>
                  ) : (
                    <span className="font-bold">{c.value}</span>
                  )}
                </p>
              );
            })}
          </div>
        )}
      </Section>

      {program.sites.length > 0 && (
        <Section title="관련 홈페이지">
          <ul className="flex flex-col">
            {program.sites.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {s.label}
                  <span className="sr-only"> (새 창에서 열려요)</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <p className="mt-12 text-caption text-text-tertiary">
        정보를 불러온 날짜 {formatKoDate(program.fetchedAt)} · 출처 복지로 공공데이터(한국사회보장정보원)
      </p>
    </>
  );
}
