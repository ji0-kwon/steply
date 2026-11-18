"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CHIP, CHIP_ON } from "@/lib/constants";
import { Icon } from "./icons";

// 브라우저가 "설치할 수 있어요"라고 알려 줄 때 주는 이벤트 (안드로이드 크롬 등. 아이폰 사파리는 이 이벤트가 없다)
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "steply:install-dismissed";
const DISMISS_EVENT = "steply:install-dismissed-changed";

function subscribe(onChange: () => void) {
  const display = window.matchMedia("(display-mode: standalone)");
  window.addEventListener("storage", onChange);
  window.addEventListener(DISMISS_EVENT, onChange);
  display.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(DISMISS_EVENT, onChange);
    display.removeEventListener("change", onChange);
  };
}

/** [이미 설치해서 앱으로 연 상태, 안내를 닫은 적 있음, 아이폰·아이패드] 를 "101" 같은 글자 하나로 돌려준다 */
function getSnapshot(): string {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  let dismissed = false;
  try {
    dismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    // 저장소를 못 쓰면 닫은 기록만 못 남긴다
  }
  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return `${Number(standalone)}${Number(dismissed)}${Number(ios)}`;
}

// 서버에서 그릴 때는 "이미 설치함"으로 보고 숨긴다 (설치 여부는 브라우저에서만 알 수 있다)
const getServerSnapshot = () => "100";

/**
 * 폰 홈 화면에 설치하도록 안내하는 작은 카드.
 * 안드로이드: "앱으로 설치하기" 버튼 / 아이폰: "공유 → 홈 화면에 추가" 안내 / 이미 설치했으면 숨김.
 */
export function InstallPrompt() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault(); // 브라우저 기본 배너 대신 우리 카드를 보여 준다
      setDeferred(e as InstallEvent);
    };
    const onInstalled = () => setDeferred(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const [standalone, dismissed, ios] = [...state].map((c) => c === "1");
  if (standalone || dismissed) return null;
  if (!deferred && !ios) return null; // 설치할 수 없는 환경(컴퓨터 등)에서는 보이지 않는다

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  }

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // 못 남겨도 괜찮다 (다음에 또 보일 뿐이다)
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  }

  return (
    <section
      aria-label="앱 설치 안내"
      className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4"
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-ink">
        <Icon name="steps" size={22} strokeWidth={2.4} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="text-[16px] font-extrabold leading-6">폰 홈 화면에 Steply 추가</h2>
        {deferred ? (
          <>
            <p className="text-[14px] leading-5 text-ink2">앱처럼 바로 열 수 있어요.</p>
            <button type="button" onClick={install} className={`${CHIP} ${CHIP_ON} mt-1 self-start`}>
              앱으로 설치하기
            </button>
          </>
        ) : (
          <p className="flex flex-wrap items-center gap-x-1 text-[14px] leading-5 text-ink2">
            Safari 아래쪽 공유 버튼
            <Icon name="share" size={16} className="text-ink" />
            을 누르고, ‘홈 화면에 추가’를 골라 주세요.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="설치 안내 닫기"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-ink2 hover:bg-soft"
      >
        <Icon name="close" size={20} />
      </button>
    </section>
  );
}
