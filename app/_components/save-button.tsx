"use client";

import { useOptimistic, useTransition } from "react";
import { setSaved } from "../actions";
import { Icon } from "./icons";
import { useToast } from "./toast";

/**
 * 저장 / 저장 해제 버튼.
 * 누르면 화면은 바로 바뀌고(optimistic), 서버가 거절하면 원래대로 돌아오며 이유를 토스트로 알려 준다.
 */
export function SaveButton({
  programId,
  programName,
  initialSaved,
  size = "card",
}: {
  programId: string;
  programName: string;
  initialSaved: boolean;
  size?: "card" | "detail";
}) {
  const toast = useToast();
  const [saved, setOptimisticSaved] = useOptimistic(initialSaved);
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (pending) return; // 처리 중에는 다시 눌러도 무시한다 (disabled 로 막으면 키보드 포커스가 사라진다)
    const next = !saved;
    startTransition(async () => {
      setOptimisticSaved(next);
      try {
        const result = await setSaved(programId, next);
        if (result.ok) toast(next ? "저장했어요" : "저장을 풀었어요");
        else toast(result.message, { long: true }); // 실패 이유는 천천히 읽을 수 있게 오래 보여 준다
      } catch {
        // 인터넷이 끊겼을 때: 화면이 오류 화면으로 바뀌지 않게 하고, 다시 해 보라고 알린다
        // (화면의 저장 표시는 transition 이 끝나면 서버 값으로 되돌아온다)
        toast("인터넷이 끊겨서 저장하지 못했어요. 연결되면 다시 눌러 주세요.", { long: true });
      }
    });
  }

  const sizeStyle =
    size === "detail"
      ? "h-14 min-w-[96px] rounded-2xl px-4 text-[16px] lg:text-[17px]"
      : "h-11 min-w-[92px] rounded-xl px-3.5 text-[15px]";
  const stateStyle = saved
    ? "border-brand-ink bg-brand-tint text-ink"
    : "border-edge bg-surface text-ink";

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-disabled={pending}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 border-[1.5px] font-bold leading-5 aria-disabled:opacity-70 ${sizeStyle} ${stateStyle}`}
    >
      <Icon
        name="bookmark"
        size={size === "detail" ? 22 : 20}
        filled={saved}
        className={saved ? "text-brand-ink" : ""}
      />
      {/* 눈에 보이는 글자는 상태를 보여 주고, 스크린리더에는 이름을 고정해서 읽힌다.
          (눌림 여부는 aria-pressed 가 알리므로 "저장됨"을 또 읽으면 중복이라 숨긴다) */}
      <span aria-hidden="true">{saved ? "저장됨" : "저장"}</span>
      <span className="sr-only">저장 · {programName}</span>
    </button>
  );
}
