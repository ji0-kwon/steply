// 연결 확인: npm run check:db
// 키 값은 화면에 찍지 않는다. 있는지 없는지와 결과만 알려 준다.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.log("❌ .env.local에 NEXT_PUBLIC_SUPABASE_URL 또는 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY가 없어요.");
  process.exit(1);
}

const supabase = createClient(url, key);

// 로그인하지 않은 상태로 저장 목록을 읽어 본다.
// 연결이 되고 규칙이 잘 걸려 있으면 "permission denied"(42501)가 나와야 한다.
const { data, error } = await supabase.from("d28_saved_programs").select("id").limit(1);

if (error?.code === "42501") {
  console.log("✅ 연결 성공: Supabase에 닿았고, 로그인하지 않은 사람은 저장 목록을 읽을 수 없어요. (정상)");
} else if (error) {
  console.log(`❌ 연결은 됐지만 예상과 달라요: ${error.code ?? ""} ${error.message}`);
  process.exit(1);
} else {
  console.log(`⚠️ 로그인 없이 읽혔어요(${data.length}행). 접근 규칙을 확인해야 해요.`);
  process.exit(1);
}
