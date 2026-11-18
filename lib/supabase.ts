import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// NEXT_PUBLIC_ 값은 이름을 글자 그대로 적어야 브라우저에도 들어간다. (변수에 담아 찾으면 비어 있다)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    ".env.local 에 NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 넣어 주세요.",
  );
}

// 로그인이 없어서 로그인 상태를 저장하지 않는다.
// 이 클라이언트는 공개 키를 쓰므로 DB 보안 정책(RLS)이 허용한 일만 할 수 있다.
export const supabase = createClient<Database>(url, publishableKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
