"use client";

import { useEffect } from "react";

/**
 * 서비스 워커(public/sw.js)를 등록한다. 눈에 보이는 것은 없다.
 * - 운영 배포에서만 등록한다. 개발 중에는 저장해 둔 옛 화면에 갇히기 쉬워서 등록하지 않는다.
 * - 새 버전이 나와서 서비스 워커가 바뀌면 화면을 한 번 새로 불러온다. (처음 설치할 때는 새로고침하지 않는다)
 */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    const onControllerChange = () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    // updateViaCache: "none" → 서비스 워커 파일은 브라우저 캐시를 거치지 않고 항상 새로 확인한다
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // 등록에 실패해도 앱은 평소처럼 쓸 수 있다 (오프라인 기능만 빠진다)
    });

    return () => navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
  }, []);

  return null;
}
