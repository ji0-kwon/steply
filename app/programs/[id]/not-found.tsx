import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonStyles } from "@/components/ui/Button";

export const metadata = { title: "찾을 수 없는 제도예요 · steply" };

export default function ProgramNotFound() {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 break-keep px-4 py-10 md:py-16">
      <EmptyState
        tone="notFound"
        headingLevel={1}
        title="찾을 수 없는 제도예요"
        description="주소가 바뀌었거나 잘못 입력했을 수 있어요. 처음으로 돌아가서 다시 골라 볼까?"
        action={
          <Link href="/" className={buttonStyles()}>
            처음으로 돌아가기
          </Link>
        }
      />
    </main>
  );
}
