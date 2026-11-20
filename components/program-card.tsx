import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatKoDate } from "@/lib/format";
import type { Program } from "@/lib/welfare/client";

// 목록의 제도 카드. 카드 전체가 하나의 링크처럼 눌리고(제목 링크를 카드 크기로 넓힘),
// 카드 안에 다른 버튼을 두지 않는다(디자인 규칙). 내용은 API 글 그대로 보여 준다.
export function ProgramCard({ program, href }: { program: Program; href: string }) {
  return (
    <Card variant="interactive" className="relative flex h-full flex-col gap-2">
      <Badge className="self-start">{program.ministry}</Badge>
      <h2 className="text-h3 text-text-primary">
        <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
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
    </Card>
  );
}
