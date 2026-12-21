"use client";

// "맞는 제도 보기"를 누른 순간부터 최소 ms 동안 안내(fallback)를 보여 주고, 그 뒤에 children을 보여 준다.
// - 첫 화면의 폼에서 markSearchStart()를 부른 경우에만 기다린다. 상세에서 돌아오기, 로그인 후 복귀,
//   주소로 바로 들어오기, 새로고침처럼 다른 길로 들어오면 기다리지 않는다.
// - 서버가 처음 그리는 HTML에서는 항상 children을 보여 준다. 그래서 JS가 늦거나 실패해도 목록은 보인다.
// - 저장 버튼의 새로고침(router.refresh)처럼 같은 화면을 다시 그릴 때도 기다리지 않는다.
import { useEffect, useState, type ReactNode } from "react";

// 브라우저 안에서만 쓰는 값. 어디에도 저장하지 않고, 고른 내용도 담지 않는다(누른 시각뿐).
let searchStartedAt = 0;

export function markSearchStart() {
  searchStartedAt = Date.now();
}

function remainingWait(ms: number) {
  if (searchStartedAt === 0) return 0;
  return Math.max(0, ms - (Date.now() - searchStartedAt));
}

export function MinLoading({
  ms,
  fallback,
  children,
}: {
  ms: number;
  fallback: ReactNode;
  children: ReactNode;
}) {
  // 처음 그릴 때 한 번만 계산한다. 서버에서는 누른 시각이 없으니 0(바로 보여 주기)이 된다.
  const [wait] = useState(() => remainingWait(ms));
  const [done, setDone] = useState(wait === 0);

  useEffect(() => {
    // 한 번 쓰면 지운다. 뒤로 가기 등으로 다시 들어와도 기다리지 않게.
    searchStartedAt = 0;
    if (wait === 0) return;
    const timer = setTimeout(() => setDone(true), wait);
    return () => clearTimeout(timer);
  }, [wait]);

  return done ? children : fallback;
}
