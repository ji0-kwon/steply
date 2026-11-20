import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// 로그인 상태를 새로 고치기만 한다. "로그인해야 볼 수 있는 화면" 확인은
// 여기서 하지 않고, 데이터를 읽는 곳(서버)에서 직접 한다.
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // 정적 파일(_next/static, _next/image, 파비콘, 이미지)은 건너뛴다.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
