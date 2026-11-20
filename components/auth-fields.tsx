"use client";

// 로그인·가입 화면이 함께 쓰는 입력칸과 버튼.
import Link from "next/link";
import { useState, type ReactNode } from "react";

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-50";
const inputBox = `min-h-11 rounded-md border border-zinc-400 bg-white px-3 text-base text-zinc-900 dark:border-zinc-500 dark:bg-zinc-900 dark:text-zinc-50 ${ring}`;
const labelText = "text-sm font-medium text-zinc-900 dark:text-zinc-50";

export function EmailField({ defaultValue }: { defaultValue?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="email" className={labelText}>
        이메일
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        defaultValue={defaultValue}
        required
        className={inputBox}
      />
    </div>
  );
}

// 비밀번호 칸. 작은 화면에서 오타가 나기 쉬워서 "보기/숨기기" 버튼을 붙였다.
export function PasswordField(props: { autoComplete: string; hint?: string; minLength?: number }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="password" className={labelText}>
        비밀번호
      </label>
      <div className="flex gap-2">
        <input
          id="password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete={props.autoComplete}
          aria-describedby={props.hint ? "password-hint" : undefined}
          minLength={props.minLength}
          required
          className={`${inputBox} min-w-0 flex-1`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "비밀번호 숨기기" : "비밀번호 보기"}
          className={`min-h-11 min-w-16 shrink-0 rounded-md border border-zinc-400 px-3 text-sm font-medium text-zinc-900 dark:border-zinc-500 dark:text-zinc-50 ${ring}`}
        >
          {show ? "숨기기" : "보기"}
        </button>
      </div>
      {props.hint && (
        <p id="password-hint" className="text-sm text-zinc-700 dark:text-zinc-300">
          {props.hint}
        </p>
      )}
    </div>
  );
}

export function SubmitButton(props: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={props.pending}
      className={`min-h-11 rounded-md bg-zinc-900 px-4 text-base font-medium text-white disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 ${ring}`}
    >
      {props.pending ? "잠시만요…" : props.children}
    </button>
  );
}

// 오류나 안내 문구. 화면 읽기 도구가 바로 읽어 주도록 role을 준다.
// 바로 눌러서 다음 행동으로 갈 수 있게 링크를 같은 상자 안에 둘 수 있다.
export function Notice(props: { message?: string; link?: { href: string; label: string } }) {
  if (!props.message) return null;
  return (
    <div
      role="alert"
      className="flex flex-col rounded-md border border-zinc-400 bg-zinc-100 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-500 dark:bg-zinc-800 dark:text-zinc-50"
    >
      <p>{props.message}</p>
      {props.link && (
        <Link
          href={props.link.href}
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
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
    <p className="flex flex-wrap items-center gap-x-1 text-sm text-zinc-700 dark:text-zinc-300">
      {props.intro}
      <Link
        href={props.href}
        className="inline-flex min-h-11 items-center font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-50"
      >
        {props.label}
      </Link>
    </p>
  );
}
