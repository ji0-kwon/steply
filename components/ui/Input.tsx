"use client";

import { useId, type ReactNode } from "react";
import { cn } from "./cn";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  /** 입력칸 오른쪽에 붙는 것(예: 비밀번호 "보기" 버튼) */
  trailing?: ReactNode;
};

export function Input({ label, hint, error, trailing, className, id, ...rest }: Props) {
  const auto = useId();
  const fid = id ?? auto;
  const msg = error ?? hint;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fid} className="text-label text-text-primary">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={fid}
          {...rest}
          aria-invalid={!!error || undefined}
          aria-describedby={msg ? `${fid}-msg` : undefined}
          className={cn(
            "h-11 min-w-0 flex-1 rounded-md bg-surface px-3 text-body-1 text-text-primary placeholder:text-text-tertiary",
            "border transition duration-fast ease-standard",
            error ? "border-error" : "border-border-strong hover:border-primary-hover",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
            "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-disabled disabled:border-border",
            className,
          )}
        />
        {trailing}
      </div>
      {msg && (
        <p id={`${fid}-msg`} className={cn("text-caption", error ? "text-error" : "text-text-secondary")}>
          {msg}
        </p>
      )}
    </div>
  );
}
