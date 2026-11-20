import type { ReactNode } from "react";
import { cn } from "./cn";

type Tone = "info" | "error" | "success" | "warning";

const tones: Record<Tone, string> = {
  info: "bg-info-soft text-info",
  error: "bg-error-soft text-error",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
};

// 짧은 안내 띠. 색만으로 구분하지 않도록 아이콘과 글을 함께 둔다. 오류는 role="alert"로 바로 읽힌다.
export function Banner({
  tone = "info",
  children,
  action,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex flex-col gap-1 rounded-md p-3 text-body-2", tones[tone], className)}
    >
      <p className="flex items-start gap-2">
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-0.5 size-5 shrink-0"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5h.01" />
        </svg>
        <span>{children}</span>
      </p>
      {action}
    </div>
  );
}
