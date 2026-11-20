// 브라우저(클릭·입력하는 조각)에서 쓰는 Supabase 연결.
// 공개돼도 되는 값(주소, 공개용 키)만 쓴다. 비밀 키는 이 프로젝트에서 쓰지 않는다.
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
