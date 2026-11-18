"use client";

import { useRouter } from "next/navigation";
import { Icon } from "./icons";

/** 이전 화면으로. 바로 열린 화면이라 돌아갈 곳이 없으면 홈으로 간다 */
export function BackButton({ label = "뒤로 가기" }: { label?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="inline-flex size-11 items-center justify-center rounded-[14px] text-ink"
    >
      <Icon name="chevronLeft" size={26} strokeWidth={2.4} />
    </button>
  );
}
