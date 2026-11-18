import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATEGORY_PILL, categoryByKey, NATIONWIDE, situationLabel } from "@/lib/constants";
import { getProgram, getSavedIds, getToday } from "@/lib/programs";
import { deadlineInfo, formatLong, formatMonthDay, isStale } from "@/lib/time";
import { BackButton } from "../../_components/back-button";
import { DeadlineBadge } from "../../_components/deadline-badge";
import { Icon } from "../../_components/icons";
import { MatchReason } from "../../_components/match-reason";
import { ExampleBanner } from "../../_components/example-banner";
import { OfficialLinkButton } from "../../_components/official-link-button";
import { SaveButton } from "../../_components/save-button";
import { DetailSkeleton } from "../../_components/skeletons";

type Params = Promise<{ id: string }>;

export default function ProgramPage({ params }: { params: Params }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex h-14 flex-none items-center px-3 md:px-6">
        <BackButton label="이전 화면으로" />
      </div>
      {/* 주소의 제도 번호는 요청이 와야 알 수 있어서 Suspense 안에서 읽는다 */}
      <Suspense fallback={<DetailSkeleton />}>
        <ProgramDetail params={params} />
      </Suspense>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-[16px] font-extrabold leading-6">{title}</h2>
      <div className="text-[16px] leading-[26px] text-ink2">{children}</div>
    </section>
  );
}

function periodText(deadline: string | null, today: string): string {
  const info = deadlineInfo(deadline, today);
  if (!deadline || info.kind === "always") return "언제든 신청할 수 있어요.";
  if (info.kind === "today") return `오늘(${formatLong(deadline)})이 마지막 날이에요.`;
  if (info.kind === "closed") {
    return `${formatMonthDay(deadline)}에 마감됐어요. 다음 모집이 있는지 공식 사이트에서 확인해 봐요.`;
  }
  return `${formatLong(deadline)}까지예요. 오늘 기준 ${info.days}일 남았어요.`;
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

const HOW_TO_APPLY = [
  "아래 버튼으로 공식 사이트에 들어가요.",
  "안내에 따라 신청서를 작성해요.",
  "제출하면 신청이 끝나요.",
];

async function ProgramDetail({ params }: { params: Params }) {
  const { id } = await params;
  const today = await getToday();
  const [program, savedIds] = await Promise.all([getProgram(id), getSavedIds()]);
  if (!program) notFound();

  const p = program;
  const info = deadlineInfo(p.deadline, today);
  const category = categoryByKey(p.category);
  const stale = isStale(p.last_checked_on, today); // R3
  const nationwide = p.region === NATIONWIDE;

  return (
    // 폰·태블릿: 내용 아래에 버튼 줄이 붙어 따라다님 / 컴퓨터(1024px~): 오른쪽에 버튼 패널이 따라다님
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12 lg:px-8">
      <main id="main" tabIndex={-1} className="focus:outline-none flex flex-1 flex-col gap-5 px-5 pb-6 md:px-8 md:pb-14 lg:px-0 lg:pt-2">
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <span className={CATEGORY_PILL}>
              <Icon name={category.icon} size={16} className="text-brand-ink" />
              {category.key}
            </span>
          ) : null}
          <DeadlineBadge info={info} withSoonNote />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-[26px] font-extrabold leading-[36px] tracking-[-0.02em] md:text-[34px] md:leading-[46px]">
            {p.is_sample ? <span className="text-ink3">[샘플] </span> : null}
            {p.name}
          </h1>
          <p className="text-[17px] leading-[27px] text-ink2">{p.summary}</p>
        </div>

        <MatchReason program={p} />

        <Section title="누구에게">
          {nationwide
            ? `만 ${p.age_min}~${p.age_max}세, 전국 어디에 살아도 돼요.`
            : `만 ${p.age_min}~${p.age_max}세, ${p.region}에 사는 분이에요.`}
        </Section>

        <Section title="이런 상황에 도움이 돼요">
          {p.situation_tags.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {p.situation_tags.map((tag) => (
                <li key={tag} className="rounded-full bg-soft px-3.5 py-1.5 text-[15px] font-semibold leading-5 text-ink">
                  {situationLabel(tag)}
                </li>
              ))}
            </ul>
          ) : (
            "어떤 상황이어도 볼 수 있어요."
          )}
        </Section>

        <Section title="신청 기간">{periodText(p.deadline, today)}</Section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[16px] font-extrabold leading-6">신청 방법</h2>
          <ol className="flex flex-col gap-2.5">
            {HOW_TO_APPLY.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-[16px] leading-[26px] text-ink2">
                <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-[14px] font-extrabold leading-none text-white">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-1.5 rounded-2xl bg-soft p-4">
          <h2 className="text-[16px] font-extrabold leading-6">정보를 확인한 날</h2>
          <dl className="flex flex-col gap-0.5 text-[15px] leading-6 text-ink2">
            <div className="flex gap-2">
              <dt className="font-bold">기준일</dt>
              <dd>{p.as_of_date}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-bold">마지막 확인일</dt>
              <dd>{p.last_checked_on}</dd>
            </div>
          </dl>
          <p
            className={`mt-1 flex items-start gap-1.5 text-[14px] leading-5 ${stale ? "font-bold text-warn-ink" : "text-ink3"}`}
          >
            {stale ? <Icon name="alert" size={16} className="mt-0.5" /> : null}
            {stale
              ? "확인한 지 오래됐어요. 신청 전에 공식 사이트에서 꼭 다시 확인해 주세요."
              : "신청 전에 공식 사이트에서 다시 확인해 주세요."}
          </p>
        </section>

        <div className="flex flex-col gap-1">
          <p className="text-[15px] font-bold leading-6">공식 링크 · {hostOf(p.official_url)}</p>
          {p.is_sample ? (
            <p className="text-[14px] leading-5 text-ink3">
              [샘플] 예시 데이터라서 실제 제도가 아니에요.
            </p>
          ) : null}
        </div>

        {/* 예시 데이터 안내(푸터): 본문 끝에 두면 아래의 저장·공식 사이트 버튼 줄이 맨 아래에 붙어 있어도 가려지지 않는다 */}
        {p.is_sample ? <ExampleBanner className="px-0" /> : null}
      </main>

      <div className="sticky bottom-0 z-40 flex gap-3 border-t border-line bg-surface px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 md:px-8 lg:sticky lg:bottom-auto lg:top-6 lg:col-start-2 lg:row-start-1 lg:flex-col lg:gap-3 lg:rounded-3xl lg:border lg:p-5 lg:shadow-[0_4px_16px_rgba(60,50,40,0.08)]">
        <SaveButton programId={p.id} programName={p.name} initialSaved={savedIds.has(p.id)} size="detail" />
        <OfficialLinkButton url={p.official_url} isSample={p.is_sample} />
      </div>
    </div>
  );
}
