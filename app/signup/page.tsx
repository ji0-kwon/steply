import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { safeNext } from "@/lib/auth/redirect";
import { Card } from "@/components/ui/Card";
import { SignupForm } from "./signup-form";

export const metadata = { title: "가입하기 · steply" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 break-keep px-4 py-10 md:py-16">
      <h1 className="text-h2 text-text-primary">가입하기</h1>
      <p className="mt-2 text-body-1 text-text-secondary">
        이메일과 비밀번호만 있으면 돼요. 이름이나 학교는 묻지 않아요.
      </p>
      <Card className="mt-6">
        <Suspense fallback={<p className="text-body-2 text-text-secondary">잠시만요…</p>}>
          <SignupBody searchParams={searchParams} />
        </Suspense>
      </Card>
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
