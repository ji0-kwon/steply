// Supabase 값(주소, 공개용 키)이 들어 있는지 확인한다. 값 자체는 내보내지 않는다.
// 값이 없을 때 화면 전체가 오류로 무너지지 않고, 안내 문구만 보여 주기 위해 쓴다.
export function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
