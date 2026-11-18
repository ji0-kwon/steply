"use client"; // 오류 화면은 클라이언트 컴포넌트여야 한다

import Link from "next/link";
import { useEffect } from "react";
import { BTN_PRIMARY } from "@/lib/constants";
import { Icon } from "./_components/icons";

// 이 버전의 Next.js 는 다시 시도 함수 이름이 reset 이 아니라 retry 다.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" tabIndex={-1} className="focus:outline-none mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-soft text-ink2">
        <Icon name="alert" size={28} />
      </span>
      <h1 role="alert" className="text-[24px] font-extrabold leading-8">
        지원 정보를 불러오지 못했어요
      </h1>
      <p className="text-[16px] leading-6 text-ink2">
        인터넷이 잠깐 불안정했을 수 있어요. 다시 불러와 볼까요?
      </p>
      <div className="mt-3 flex w-full flex-col gap-2">
        <button
          type="button"
          onClick={() => retry()}
          className={BTN_PRIMARY}
        >
          <Icon name="refresh" size={20} />
          다시 불러오기
        </button>
        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center text-[16px] font-bold underline underline-offset-4"
        >
          홈으로 가기
        </Link>
      </div>
    </main>
  );
}
