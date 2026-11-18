"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./icons";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** 인터넷이 끊기면 맨 위에 알린다. 서버에서 그릴 때는 온라인이라고 본다. */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );

  // role="status" 영역은 항상 두어야 스크린리더가 바뀐 문구를 읽어 준다
  return (
    <div role="status" aria-live="polite" className="sticky top-0 z-50">
      {online ? null : (
        <p className="flex items-center justify-center gap-2 bg-warn-bg px-4 py-2.5 text-center text-[14px] font-bold leading-5 text-warn-ink">
          <Icon name="alert" size={16} />
          인터넷이 끊겼어요. 찾기와 저장은 인터넷이 될 때만 돼요.
        </p>
      )}
    </div>
  );
}
