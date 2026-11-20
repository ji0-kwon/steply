// 로그인 뒤에 돌아갈 주소(?next=)를 확인한다.
// 우리 사이트 안의 주소만 허용한다. 그렇지 않으면 기본값("/")으로 보낸다.
// (다른 사이트로 보내는 주소가 섞이면 사기에 쓰일 수 있다.)

const BASE = "http://steply.local";

export function safeNext(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2000) return fallback;

  // "/"로 시작하는 사이트 안의 주소만. "//"(다른 사이트)와 역슬래시는 거절한다.
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return fallback;

  // 실제로 해석해 봐도 우리 사이트 안인지 한 번 더 확인한다.
  let parsed: URL;
  try {
    parsed = new URL(value, BASE);
  } catch {
    return fallback;
  }
  if (parsed.origin !== BASE) return fallback;

  // 로그인·가입 화면으로 다시 돌아가면 빙글빙글 돌게 된다.
  if (parsed.pathname === "/login" || parsed.pathname === "/signup") return fallback;

  return value;
}

// 로그인·가입 화면끼리 오갈 때 돌아갈 주소를 이어 붙인다.
export function withNext(path: "/login" | "/signup", next: string): string {
  return next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`;
}
