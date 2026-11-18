// 데이터를 불러오는 동안 먼저 보여 주는 "뼈대" 화면들.
// 움직임 줄이기 설정을 켠 사람에게는 깜빡이지 않게 motion-safe 일 때만 움직인다.

const BONE = "rounded-lg bg-line motion-safe:animate-pulse";

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-[20px] border border-line bg-surface p-4">
      <div className="flex justify-between">
        <div className={`${BONE} h-8 w-20 !rounded-full`} />
        <div className={`${BONE} h-8 w-14 !rounded-full`} />
      </div>
      <div className={`${BONE} h-6 w-3/4`} />
      <div className={`${BONE} h-5 w-full`} />
      <div className={`${BONE} h-5 w-2/3`} />
      <div className="mt-1 flex items-center justify-between border-t border-line pt-3">
        <div className={`${BONE} h-5 w-28`} />
        <div className={`${BONE} h-11 w-24 !rounded-xl`} />
      </div>
    </div>
  );
}

/** 제도 카드 목록이 올 자리 */
export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="불러오는 중이에요"
      className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3"
    >
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

/** 분야 타일이 올 자리 */
export function TilesSkeleton() {
  return (
    <div
      role="status"
      aria-label="불러오는 중이에요"
      className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
    >
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="flex min-h-[164px] flex-col justify-between rounded-[20px] border border-line p-4"
        >
          <div className={`${BONE} size-[52px] !rounded-2xl`} />
          <div className="flex flex-col gap-2">
            <div className={`${BONE} h-6 w-16`} />
            <div className={`${BONE} h-4 w-20`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** 제도 상세가 올 자리 */
export function DetailSkeleton() {
  return (
    <div role="status" aria-label="불러오는 중이에요" className="flex flex-col gap-4 px-5 pt-2">
      <div className={`${BONE} h-8 w-32 !rounded-full`} />
      <div className={`${BONE} h-8 w-4/5`} />
      <div className={`${BONE} h-5 w-full`} />
      <div className={`${BONE} h-5 w-2/3`} />
      <div className={`${BONE} mt-2 h-24 w-full !rounded-2xl`} />
      <div className={`${BONE} h-20 w-full !rounded-2xl`} />
      <div className={`${BONE} h-20 w-full !rounded-2xl`} />
    </div>
  );
}
