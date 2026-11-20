// 맨 위 줄 오른쪽: 로그인했으면 "로그아웃", 아니면 "로그인".
// 로그인 상태는 쿠키(요청 시점 값)를 읽어야 알 수 있어서,
// 이 컴포넌트는 반드시 <Suspense> 안에서 쓴다(layout.tsx 참고).
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { logout } from "@/lib/auth/actions";
import { LoginLink } from "@/components/login-link";

export async function AuthNav() {
  // Supabase 값이 없으면 로그인 상태를 확인할 수 없다. 화면 전체가 무너지지 않게 로그인 링크만 보여 준다.
  if (!hasSupabaseEnv()) return <LoginLink />;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (data?.claims) {
    return (
      <form action={logout}>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-zinc-900 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-50 dark:focus-visible:outline-zinc-50"
        >
          로그아웃
        </button>
      </form>
    );
  }

  return <LoginLink />;
}
