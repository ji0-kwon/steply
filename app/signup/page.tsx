import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { safeNext } from "@/lib/auth/redirect";
import { SignupForm } from "./signup-form";

export const metadata = { title: "가입하기 · Steply" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <main className="mx-auto w-full max-w-sm flex-1 break-keep px-4 py-10">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">가입하기</h1>
      <p className="mt-2 text-base text-zinc-700 dark:text-zinc-300">
        이메일과 비밀번호만 있으면 돼요. 이름이나 학교는 묻지 않아요.
      </p>
      <Suspense fallback={<p className="mt-6 text-sm text-zinc-700 dark:text-zinc-300">잠시만요…</p>}>
        <SignupBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SignupBody({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const next = safeNext((await searchParams).next);

  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims) redirect(next);
  }

  return <SignupForm next={next} />;
}
