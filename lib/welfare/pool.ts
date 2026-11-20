// 한꺼번에 너무 많이 보내지 않도록, 동시에 최대 limit개만 실행하면서 순서는 그대로 돌려준다.
// (복지로 API가 짧은 시간에 몰리는 요청을 제한하기 때문이다.)
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
  return results;
}
