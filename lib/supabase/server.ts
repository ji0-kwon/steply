// 서버(화면을 만드는 쪽)에서 쓰는 Supabase 연결. 로그인 상태는 쿠키에서 읽는다.
// Cache Components 때문에 이 함수는 <Suspense> 안에서 불러야 한다
// (쿠키를 읽는 곳이 Suspense 밖이면 빌드 오류가 난다).
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 서버 컴포넌트에서는 쿠키를 쓸 수 없다.
            // 로그인 기능을 만들 때 proxy.ts가 로그인 갱신을 맡는다.
          }
        },
      },
    },
  );
}
