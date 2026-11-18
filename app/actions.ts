"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { describeDbError } from "@/lib/db-errors";
import { isUuid } from "@/lib/programs";
import { supabase } from "@/lib/supabase";

export type SaveResult = { ok: true; saved: boolean } | { ok: false; message: string };

/**
 * 제도를 저장하거나 저장을 푼다.
 * 순서: 입력 모양 확인 → DB 저장 → 실패는 던지지 않고 { ok:false, message } 로 돌려준다.
 * (DB 가 마지막으로 한 번 더 막는다: 가상 프로필 외의 사용자는 거절)
 */
export async function setSaved(programId: string, saved: boolean): Promise<SaveResult> {
  if (typeof programId !== "string" || !isUuid(programId) || typeof saved !== "boolean") {
    return { ok: false, message: "이 지원을 찾을 수 없어요. 목록을 새로 불러와 볼래요?" };
  }

  const user = getCurrentUser();

  if (saved) {
    const { error } = await supabase
      .from("steply_saved")
      .insert({ user_key: user.key, program_id: programId });
    // 이미 저장돼 있으면(23505) 원하는 상태가 된 것이니 성공으로 본다
    if (error && error.code !== "23505") return { ok: false, message: describeDbError(error) };
  } else {
    const { error } = await supabase
      .from("steply_saved")
      .delete()
      .eq("user_key", user.key)
      .eq("program_id", programId);
    if (error) return { ok: false, message: describeDbError(error) };
  }

  // 저장 상태가 보이는 모든 화면을 새로 그리도록 알린다
  revalidatePath("/", "layout");
  return { ok: true, saved };
}
