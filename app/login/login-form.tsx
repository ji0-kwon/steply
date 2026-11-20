"use client";

import { useActionState } from "react";
import { login, type AuthState } from "@/lib/auth/actions";
import { withNext } from "@/lib/auth/redirect";
import { EmailField, Notice, PasswordField, SubmitButton, SwitchLink } from "@/components/auth-fields";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(login, null);

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {next !== "/" && (
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          로그인하면 보던 화면으로 바로 돌아가요.
        </p>
      )}
      <EmailField defaultValue={state?.email} />
      <PasswordField autoComplete="current-password" />
      <Notice message={state?.message} link={state?.link} />
      <SubmitButton pending={pending}>로그인</SubmitButton>
      <SwitchLink intro="처음이에요?" href={withNext("/signup", next)} label="가입하러 갈까?" />
    </form>
  );
}
