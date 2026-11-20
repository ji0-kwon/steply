import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";

// 로그인 상태와, 내가 저장한 제도 ID(최근에 저장한 순)를 읽는다.
// 본인 것만 읽는 보장은 DB 규칙(RLS)이 한다. 쿠키를 읽으므로 반드시 <Suspense> 안에서 부른다.
export type SavedState =
  | { status: "anon" }
  | { status: "error" }
  | { status: "ready"; ids: string[] };

export async function getSaved(): Promise<SavedState> {
  if (!hasSupabaseEnv()) return { status: "anon" };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { status: "anon" };

  const { data: rows, error } = await supabase
    .from("d28_saved_programs")
    .select("program_id")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("saved: 저장 목록을 불러오지 못했어요", error.code);
    return { status: "error" };
  }
  return { status: "ready", ids: (rows ?? []).map((r: { program_id: string }) => r.program_id) };
}
