// 서버에서 Supabase 의 제도·저장 정보를 읽는 도구 모음.
// 읽기에 실패하면 던진다 → app/error.tsx 가 "다시 불러오기" 화면을 보여 준다.
import { connection } from "next/server";
import type { Conditions } from "./conditions";
import { CATEGORIES, NATIONWIDE } from "./constants";
import { getCurrentUser } from "./current-user";
import { matches, type Program } from "./matching";
import { supabase } from "./supabase";
import { todayKST } from "./time";

export type { Program };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

/**
 * 오늘 날짜(한국 기준). 요청이 들어온 뒤에야 계산하도록 connection() 을 먼저 기다린다.
 * (미리 만들어 두는 화면에 날짜가 굳어 버리는 것을 막는다)
 */
export async function getToday(): Promise<string> {
  await connection();
  return todayKST();
}

function fail(what: string, error: { message: string }): never {
  throw new Error(`${what}: ${error.message}`);
}

/** R1: 나이·지역·상황이 맞는 제도 */
export async function getMatchingPrograms(c: Conditions): Promise<Program[]> {
  const { data, error } = await supabase
    .from("steply_programs")
    .select("*")
    .lte("age_min", c.age)
    .gte("age_max", c.age)
    .in("region", [c.region, NATIONWIDE]);
  if (error) fail("맞는 제도를 읽지 못했어요", error);
  // 상황 태그 규칙은 matching.ts 한곳에서 판단한다
  return (data ?? []).filter((p) => matches(p, c));
}

/** F3: 조건과 상관없이 분야의 제도 전부 (분야를 안 주면 전체) */
export async function getProgramsByCategory(category?: string): Promise<Program[]> {
  let query = supabase.from("steply_programs").select("*");
  if (category) query = query.eq("category", category);
  const { data, error } = await query;
  if (error) fail("제도 목록을 읽지 못했어요", error);
  return data ?? [];
}

/** 분야별 제도 개수 */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const { data, error } = await supabase.from("steply_programs").select("category");
  if (error) fail("분야별 개수를 읽지 못했어요", error);
  const counts: Record<string, number> = Object.fromEntries(CATEGORIES.map((c) => [c.key, 0]));
  for (const row of data ?? []) counts[row.category] = (counts[row.category] ?? 0) + 1;
  return counts;
}

/** 제도 한 개. 없거나 번호 모양이 틀리면 null */
export async function getProgram(id: string): Promise<Program | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await supabase
    .from("steply_programs")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) fail("제도를 읽지 못했어요", error);
  return data;
}

/** 내가 저장한 제도 번호들 */
export async function getSavedIds(): Promise<Set<string>> {
  const user = getCurrentUser();
  const { data, error } = await supabase
    .from("steply_saved")
    .select("program_id")
    .eq("user_key", user.key);
  if (error) fail("저장 목록을 읽지 못했어요", error);
  return new Set((data ?? []).map((row) => row.program_id));
}

/** 내가 저장한 제도 전체 */
export async function getSavedPrograms(): Promise<Program[]> {
  const ids = [...(await getSavedIds())];
  if (ids.length === 0) return [];
  const { data, error } = await supabase.from("steply_programs").select("*").in("id", ids);
  if (error) fail("저장한 제도를 읽지 못했어요", error);
  return data ?? [];
}
