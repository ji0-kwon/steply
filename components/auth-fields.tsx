"use client";

// 로그인·가입 화면이 함께 쓰는 입력칸과 안내. 모양은 components/ui 의 공통 컴포넌트를 쓴다.
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/components/ui/cn";

export function EmailField({ defaultValue }: { defaultValue?: string }) {
  return (
    <Input
      label="이메일"
      name="email"
      type="email"
      autoComplete="email"
      inputMode="email"
      defaultValue={defaultValue}
      required
    />
  );
}

// 비밀번호 칸. 작은 화면에서 오타가 나기 쉬워서 "보기/숨기기" 버튼을 붙였다.
export function PasswordField(props: { autoComplete: string; hint?: string; minLength?: number }) {
  const [show, setShow] = useState(false);
  return (
    <Input
      label="비밀번호"
      name="password"
      type={show ? "text" : "password"}
      autoComplete={props.autoComplete}
      minLength={props.minLength}
      hint={props.hint}
      required
      trailing={
        <Button
          type="button"
          variant="secondary"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "비밀번호 숨기기" : "비밀번호 보기"}
          className="min-w-20 shrink-0"
        >
          {show ? "숨기기" : "보기"}
        </Button>
      }
    />
  );
}

export function SubmitButton(props: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" loading={props.pending} className="w-full">
      {props.children}
    </Button>
  );
}

// 오류나 안내 문구. 화면 읽기 도구가 바로 읽어 주도록 role을 준다.
// 색만으로 구분하지 않도록 아이콘을 함께 둔다. 같은 상자 안에 링크를 둘 수 있다.
export function Notice(props: {
  message?: string;
  tone?: "error" | "info";
  link?: { href: string; label: string };
}) {
  if (!props.message) return null;
  const tone = props.tone ?? "error";
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col rounded-md p-3 text-body-2",
        tone === "error" ? "bg-error-soft text-error" : "bg-info-soft text-info",
      )}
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
        <span>{props.message}</span>
      </p>
      {props.link && (
        <Link
          href={props.link.href}
          className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          {props.link.label}
        </Link>
      )}
    </div>
  );
}

// 로그인 ↔ 가입으로 오가는 링크. 누르는 높이를 다른 버튼과 같게 맞췄다.
export function SwitchLink(props: { intro: string; href: string; label: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-1 text-body-2 text-text-secondary">
      {props.intro}
      <Link
        href={props.href}
        className="inline-flex min-h-11 items-center font-bold text-primary-hover underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
      >
        {props.label}
      </Link>
    </p>
  );
}
