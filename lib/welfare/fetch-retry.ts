// 복지로 API가 가끔 몇 초씩 응답을 멈춘다(실제 배포에서 관찰됨).
// 오래 기다리지 말고 짧게(기본 5초) 기다린 뒤 다시 시도한다(기본 3번).
// 정상일 때는 1초 안팎에 끝나서 느려지지 않는다.
// 주소(키가 들어 있음)는 오류 문구에 넣지 않는다.

export type FetchLike = (url: string, init: { signal: AbortSignal }) => Promise<Response>;

export async function fetchTextWithRetry(
  url: string,
  opts: { fetchImpl?: FetchLike; attempts?: number; timeoutMs?: number } = {},
): Promise<string> {
  const { fetchImpl = fetch as FetchLike, attempts = 3, timeoutMs = 5000 } = opts;
  let last: Error = new Error("unknown");

  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return await res.text();
      last = new Error(`http-${res.status}`);
      // 요청이 잘못된 경우(4xx)는 다시 해도 같다. 429(너무 많은 요청)와 5xx는 다시 시도한다.
      if (res.status >= 400 && res.status < 500 && res.status !== 429) throw last;
    } catch (e) {
      last = e instanceof Error ? e : new Error("unknown");
      if (/^http-4\d\d$/.test(last.message) && last.message !== "http-429") throw last;
    }
  }
  throw last;
}
