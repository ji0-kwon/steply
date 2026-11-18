import Link from "next/link";
import { BTN_PRIMARY } from "@/lib/constants";
import { Icon } from "./_components/icons";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="focus:outline-none mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-soft text-ink2">
        <Icon name="search" size={28} />
      </span>
      <h1 className="text-[24px] font-extrabold leading-8">찾는 페이지가 없어요</h1>
      <p className="text-[16px] leading-6 text-ink2">
        주소가 바뀌었거나 사라진 지원일 수 있어요. 홈에서 다시 찾아봐요.
      </p>
      <div className="mt-3 flex w-full flex-col gap-2">
        <Link
          href="/"
          className={BTN_PRIMARY}
        >
          홈으로 가기
        </Link>
        <Link
          href="/browse"
          className="inline-flex h-12 items-center justify-center text-[16px] font-bold underline underline-offset-4"
        >
          분야별로 둘러보기
        </Link>
      </div>
    </main>
  );
}
