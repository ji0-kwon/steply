"use client";

import { useActionState } from "react";
import { signup, type AuthState } from "@/lib/auth/actions";
import { withNext } from "@/lib/auth/redirect";
import { EmailField, Notice, PasswordField, SubmitButton, SwitchLink } from "@/components/auth-fields";
import { Checkbox } from "@/components/ui/Checkbox";

export function SignupForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signup, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {next !== "/" && (
        <p className="text-body-2 text-text-secondary">가입하면 보던 화면으로 바로 돌아가요.</p>
      )}
      <EmailField defaultValue={state?.email} />
      <PasswordField
        autoComplete="new-password"
        minLength={6}
        hint="6자 이상으로 만들어 주세요. 영문과 숫자를 섞으면 더 안전해요."
      />
      <div className="flex flex-col">
        <p className="text-body-2 text-text-secondary">만 14세 이상만 가입할 수 있어요.</p>
        <Checkbox name="over14" required defaultChecked={state?.over14} label="만 14세 이상이에요" />
      </div>
      <Notice message={state?.message} tone={state?.tone} link={state?.link} />
      <SubmitButton pending={pending}>가입하기</SubmitButton>
      <SwitchLink intro="이미 계정이 있어요." href={withNext("/login", next)} label="로그인하러 갈까?" />
    </form>
  );
}
