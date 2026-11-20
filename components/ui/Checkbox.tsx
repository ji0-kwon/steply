import type { ReactNode } from "react";
import { cn } from "./cn";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode };

// 글자(label)까지 눌리는 체크칸. 누르는 줄 높이는 44px 이상이다.
export function Checkbox({ label, className, ...rest }: Props) {
  return (
    <label
      className={cn("flex min-h-11 cursor-pointer items-center gap-3 text-body-1 text-text-primary", className)}
    >
      <span className="relative inline-flex size-6 shrink-0">
        <input
          {...rest}
          type="checkbox"
          className={cn(
            "peer size-6 cursor-pointer appearance-none rounded-sm border-2 border-border-strong bg-surface",
            "transition duration-fast ease-standard hover:border-primary-hover",
            "checked:border-primary checked:bg-primary",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
            "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-sunken",
          )}
        />
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute inset-0 hidden size-6 p-1 text-on-primary peer-checked:block"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      {label}
    </label>
  );
}
