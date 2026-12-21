import type { ReactNode } from "react";
import { Mascot, type MascotState } from "./Mascot";
import { cn } from "./cn";

type Tone = "default" | "success" | "error" | "notFound" | "loading";

// 불러오기 실패(error)는 놀란 얼굴보다 "괜찮아, 다시 해보자"가 맞아 응원 표정을 쓴다.
// 놀란 표정은 없는 주소·없는 제도(notFound)처럼 가벼운 상황에만 쓴다.
const mascotFor: Record<Tone, MascotState> = {
  default: "default",
  success: "happy",
  error: "encouraging",
  notFound: "surprised",
  loading: "thinking",
};

// 빈 화면·완료·오류·대기. 글(제목→안내)이 먼저 읽히고, 캐릭터는 보조이며, 행동 버튼은 맨 아래에 둔다.
export function EmptyState({
  tone = "default",
  title,
  description,
  action,
  className,
  headingLevel = 2,
}: {
  tone?: Tone;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  /** 이 상태가 화면의 주인공(다른 제목이 없는 화면)이면 1 */
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section
      // 기다리는 중이라는 걸 화면 읽기 프로그램도 읽어 주도록 상태 영역으로 알린다.
      role={tone === "loading" ? "status" : undefined}
      aria-busy={tone === "loading" || undefined}
      className={cn(
        "flex flex-col items-center gap-4 rounded-xl border border-border bg-surface-muted p-6 text-center md:p-8",
        className,
      )}
    >
      <Mascot
        state={mascotFor[tone]}
        size={140}
        eager={tone === "loading"}
        className={cn("w-30 md:w-35", tone === "loading" && "animate-float")}
      />
      <div className="flex max-w-md flex-col gap-2">
        <Heading className="text-h3 text-text-primary">{title}</Heading>
        {description && <p className="text-body-2 text-text-secondary">{description}</p>}
      </div>
      {action}
    </section>
  );
}
