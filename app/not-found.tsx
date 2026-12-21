import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonStyles } from "@/components/ui/Button";

export const metadata = { title: "찾는 화면이 없어요 · steply" };

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 break-keep px-4 py-10 md:py-16">
      <EmptyState
        tone="notFound"
        headingLevel={1}
        title="앗, 길을 잃었나 봐요"
        description="주소가 바뀌었거나 잘못 입력했을 수 있어요. 처음으로 돌아가서 다시 찾아볼까?"
        action={
          <Link href="/" className={buttonStyles({ variant: "primary" })}>
            처음으로 돌아가기
          </Link>
        }
      />
    </main>
  );
}
