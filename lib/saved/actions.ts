"use server";

import { revalidatePath } from "next/cache";
import { findAllowed } from "@/data/programs";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type SaveResult = { ok: true } | { ok: false; message: string; needLogin?: boolean };

const ID_FORMAT = /^[A-Za-z0-9_-]{1,40}$/;
const FAILED = "지금은 저장하지 못했어요. 잠시 뒤에 다시 해볼까?";

// 제도를 저장하거나(saved=true) 저장을 해제한다(saved=false).
// 로그인 확인과 허용 목록 확인은 여기서 서버가 한다. 본인 것만 다루는 보장은 DB 규칙(RLS)도 한다.
export async function setSaved(programId: string, saved: boolean): Promise<SaveResult> {
  if (typeof programId !== "string" || !ID_FORMAT.test(programId) || !findAllowed(programId)) {
    return { ok: false, message: "찾을 수 없는 제도예요." };
  }
  if (!hasSupabaseEnv()) return { ok: false, message: FAILED };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    return { ok: false, needLogin: true, message: "로그인이 풀렸어요. 다시 로그인해 볼까?" };
  }

  if (saved) {
    // user_id는 DB가 로그인한 사람으로 채운다. 이미 저장돼 있으면(중복) 성공으로 본다.
    const { error } = await supabase.from("d28_saved_programs").insert({ program_id: programId });
    if (error && error.code !== "23505") {
      if (error.code === "P0001") {
        return { ok: false, message: "저장은 100개까지 할 수 있어요. 하나를 해제하고 다시 해볼까?" };
      }
      console.error("saved: 저장하지 못했어요", error.code);
      return { ok: false, message: FAILED };
    }
  } else {
    const { error } = await supabase.from("d28_saved_programs").delete().eq("program_id", programId);
    if (error) {
      console.error("saved: 저장 해제하지 못했어요", error.code);
      return { ok: false, message: "지금은 저장을 해제하지 못했어요. 잠시 뒤에 다시 해볼까?" };
    }
  }

  revalidatePath("/saved");
  return { ok: true };
}
