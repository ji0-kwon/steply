"use client";

// 잠깐 떴다 사라지는 안내 문구(토스트). 화면 어디서든 useToast() 로 부른다.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// long: 오류처럼 천천히 읽어야 하는 안내는 오래 보여 준다 (성공 안내는 짧게)
type Show = (text: string, options?: { long?: boolean }) => void;

const ToastContext = createContext<Show>(() => {});

export function useToast(): Show {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const counter = useRef(0);

  const show = useCallback<Show>((text, options) => {
    clearTimeout(timer.current);
    counter.current += 1;
    setMessage({ text, id: counter.current });
    timer.current = setTimeout(() => setMessage(null), options?.long ? 7000 : 2600);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext value={show}>
      {children}
      {/* 스크린리더가 바뀐 문구를 읽어 주도록 항상 화면에 둔다 */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4 md:bottom-10"
      >
        {message ? (
          <div
            key={message.id}
            className="max-w-[calc(480px-32px)] rounded-2xl border border-white/20 bg-ink px-5 py-3.5 text-[16px] font-bold leading-6 text-white shadow-[0_8px_28px_rgba(0,0,0,0.35)]"
          >
            {message.text}
          </div>
        ) : null}
      </div>
    </ToastContext>
  );
}
