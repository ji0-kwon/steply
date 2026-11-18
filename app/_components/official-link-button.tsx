"use client";

import { Icon } from "./icons";
import { useToast } from "./toast";

const STYLE =
  "inline-flex h-14 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-brand hover:bg-brand-hover px-3 text-[16px] font-extrabold leading-6 text-ink lg:flex-none lg:gap-2 lg:px-4 lg:text-[17px]";

/**
 * 공식 사이트로 가는 버튼.
 * 예시 데이터(PRD R6)의 링크는 가짜 주소라서 이동하지 않고 "준비중이에요" 토스트만 띄운다.
 */
export function OfficialLinkButton({ url, isSample }: { url: string; isSample: boolean }) {
  const toast = useToast();

  if (isSample) {
    return (
      <button type="button" onClick={() => toast("준비중이에요")} className={STYLE}>
        공식 사이트에서 신청하기
        <Icon name="external" size={20} />
      </button>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={STYLE}>
      공식 사이트에서 신청하기
      <Icon name="external" size={20} />
      <span className="sr-only"> (새 탭에서 열려요)</span>
    </a>
  );
}
