"use client";

// 저장 / 저장됨 버튼. 누르면 서버에서 저장하거나 해제하고, 실패하면 이유와 다음 행동을 알려 준다.
// 성공하면 버튼이 바로 바뀌고, 화면의 서버 값(저장 목록)도 새로 읽어 와서 다른 곳과 어긋나지 않게 한다.
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { setSaved, type SaveResult } from "@/lib/saved/actions";
import { withNext } from "@/lib/auth/redirect";
import { Button } from "@/components/ui/Button";

type Failure = Extract<SaveResult, { ok: false }>;

export function SaveButton({
  programId,
  programName,
  initialSaved,
  loginNext,
}: {
  programId: string;
  programName: string;
  /** 서버가 알려 준 저장 여부 */
  initialSaved: boolean;
  /** 로그인이 풀렸을 때 로그인 뒤에 돌아올 주소 */
  loginNext: string;
}) {
  const router = useRouter();
  const [state, setState] = useState({ base: initialSaved, saved: initialSaved });
  const [failure, setFailure] = useState<Failure | null>(null);
  const [pending, start] = useTransition();

  // 서버가 준 값이 바뀌면(화면을 새로 읽었을 때) 그 값을 따른다.
  if (state.base !== initialSaved) setState({ base: initialSaved, saved: initialSaved });
  const saved = state.saved;

  function onClick() {
    const next = !saved;
    setFailure(null);
    start(async () => {
      const res = await setSaved(programId, next);
      if (!res.ok) {
        setFailure(res);
        return;
      }
      setState((s) => ({ ...s, saved: next }));
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="secondary"
        onClick={onClick}
        loading={pending}
        aria-label={saved ? `${programName} 저장됨, 누르면 해제해요` : `${programName} 저장`}
      >
        {saved ? (
          <>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            저장됨
          </>
        ) : (
          "저장"
        )}
      </Button>
      {failure && (
        <p role="alert" className="text-caption text-error">
          {failure.message}{" "}
          {failure.needLogin && (
            <Link href={withNext("/login", loginNext)} className="font-bold underline underline-offset-4">
              로그인하러 가기
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
