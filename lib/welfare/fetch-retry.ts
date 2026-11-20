// 복지로 API는 짧은 시간에 요청이 몰리면 429(너무 많은 요청)를 돌려주거나 응답을 몇 초씩 멈춘다
// (실제 배포에서 관찰됨). 그래서 ① 오래 기다리지 않고(기본 5초) ② 실패하면 잠깐 쉬었다가
// (기본 0.8초, 2초) ③ 최대 3번까지 다시 시도한다. 서버가 Retry-After로 기다리라고 하면 그 시간을
// 따른다(최대 4초). 정상일 때는 1초 안팎에 끝나서 느려지지 않는다.
// 주소(키가 들어 있음)는 오류 문구에 넣지 않는다.

export type FetchLike = (url: string, init: { signal: AbortSignal }) => Promise<Response>;

const MAX_RETRY_AFTER_MS = 4000;

// 복지로(공공데이터포털)는 하루 호출 한도를 넘으면 429와 함께 이런 문구를 돌려준다.
async function isDailyLimit(res: Response): Promise<boolean> {
  if (res.headers.get("x-ratelimit-remaining") === "0") return true;
  const text = await res.text().catch(() => "");
  return /LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS_ERROR|일일 서비스 요청제한/.test(text);
}

export async function fetchTextWithRetry(
  url: string,
  opts: {
    fetchImpl?: FetchLike;
    attempts?: number;
    timeoutMs?: number;
    /** 시도 사이에 쉬는 시간(ms). 모자라면 마지막 값을 쓴다 */
    backoffMs?: number[];
    sleep?: (ms: number) => Promise<void>;
  } = {},
): Promise<string> {
  const {
    fetchImpl = fetch as FetchLike,
    attempts = 3,
    timeoutMs = 5000,
    backoffMs = [800, 2000],
    sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)),
  } = opts;
  let last: Error = new Error("unknown");

  for (let i = 0; i < attempts; i++) {
    let wait = backoffMs[Math.min(i, backoffMs.length - 1)] ?? 0;
    try {
      const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return await res.text();
      last = new Error(`http-${res.status}`);
      // 하루에 부를 수 있는 횟수(일일 한도)를 다 쓴 경우는 다시 해도 소용없고 한도만 더 쓴다. 바로 멈춘다.
      if (res.status === 429 && (await isDailyLimit(res))) throw new Error("rate-limit-daily");
      // 요청이 잘못된 경우(4xx)는 다시 해도 같다. 429(짧은 시간에 몰림)와 5xx는 쉬었다가 다시 시도한다.
      if (res.status >= 400 && res.status < 500 && res.status !== 429) throw last;
      const retryAfter = Number(res.headers.get("retry-after"));
      if (Number.isFinite(retryAfter) && retryAfter > 0) {
        wait = Math.max(wait, Math.min(retryAfter * 1000, MAX_RETRY_AFTER_MS));
      }
    } catch (e) {
      last = e instanceof Error ? e : new Error("unknown");
      if (last.message === "rate-limit-daily") throw last;
      if (/^http-4\d\d$/.test(last.message) && last.message !== "http-429") throw last;
    }
    if (i < attempts - 1) await sleep(wait);
  }
  throw last;
}
