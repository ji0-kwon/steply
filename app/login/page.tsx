import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { safeNext } from "@/lib/auth/redirect";
import { Card } from "@/components/ui/Card";
import { LoginForm } from "./login-form";

export const metadata = { title: "로그인 · steply" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 break-keep px-4 py-10 md:py-16">
      <h1 className="text-h2 text-text-primary">로그인</h1>
      <p className="mt-2 text-body-1 text-text-secondary">로그인하면 마음에 든 제도를 저장해 둘 수 있어요.</p>
      <Card className="mt-6">
        {/* 주소(?next=)와 로그인 상태는 요청 시점에 읽는 값이라 Suspense 안에서 읽는다. */}
        <Suspense fallback={<p className="text-body-2 text-text-secondary">잠시만요…</p>}>
          <LoginBody searchParams={searchParams} />
        </Suspense>
      </Card>
    </main>
  );
}

async function LoginBody({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const next = safeNext((await searchParams).next);

  // 이미 로그인한 사람이 들어오면 로그인 화면을 보여 주지 않고 원래 주소로 보낸다.
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims) redirect(next);
  }

  return <LoginForm next={next} />;
}
