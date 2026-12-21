import type { ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatKoDate } from "@/lib/format";
import type { Program } from "@/lib/welfare/client";

// 제도 카드. 카드 안에 저장 버튼이 있어서(디자인 규칙: 눌리는 카드 안에는 버튼을 두지 않는다)
// 일반 카드로 만들고, 아래 줄에 "자세히 보기"와 저장 영역을 둔다. 내용은 API 글 그대로 보여 준다.
export function ProgramCard({
  program,
  href,
  action,
}: {
  program: Program;
  href: string;
  /** 저장 버튼 같은 오른쪽 아래 행동 */
  action?: ReactNode;
}) {
  return (
    <Card className="flex h-full flex-col gap-2">
      <Badge className="self-start">{program.ministry}</Badge>
      <h2 className="text-h3 text-text-primary">
        <Link
          href={href}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          {program.name}
        </Link>
      </h2>
      <p className="line-clamp-3 text-body-2 text-text-secondary">{program.overview}</p>
      <p className="line-clamp-2 text-caption text-text-secondary">
        <span className="font-bold text-text-primary">대상 </span>
        {program.target}
      </p>
      <p className="mt-auto pt-2 text-caption text-text-tertiary">
        정보를 불러온 날짜 {formatKoDate(program.fetchedAt)}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* 글자 모양 버튼은 안쪽 여백만큼 들어가 보여서, 카드 글의 왼쪽 줄에 맞춘다 */}
        <Link href={href} className={buttonStyles({ variant: "tertiary", className: "-ml-5" })}>
          자세히 보기
          {/* 화면 읽기 프로그램에서 링크 목록만 들어도 어느 제도인지 알 수 있게 */}
          <span className="sr-only">: {program.name}</span>
        </Link>
        {action}
      </div>
    </Card>
  );
}
