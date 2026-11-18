import { Icon } from "./icons";

/**
 * PRD R6: 지금 보이는 제도는 모두 가상이라는 것을 알리는 안내. 화면 본문 맨 아래(푸터)에 둔다.
 * 카드와 상세에도 "[샘플]" 표시가 따로 있어서, 맨 위 띠가 없어도 가상 데이터라는 것을 알 수 있다.
 * 아래쪽 탭(또는 상세의 하단 버튼 줄)은 이 푸터 "다음"에 오므로, 맨 아래까지 내려가면
 * 푸터가 탭 바로 위에 보이고 탭은 계속 화면 맨 아래에 붙어 있다.
 */
export function ExampleBanner({ className = "px-5 md:px-8" }: { className?: string }) {
  return (
    <footer className={`flex flex-none justify-center pb-6 pt-6 lg:pb-10 ${className}`}>
      <p className="inline-flex max-w-full items-start gap-2 rounded-2xl bg-warn-bg px-4 py-3 text-[14px] font-medium leading-5 text-warn-ink">
        <Icon name="info" size={18} className="mt-px" />
        <span>
          <strong className="font-extrabold">예시 데이터예요.</strong> 화면 속 제도는 모두 가상이라 실제 신청은 할 수
          없어요.
        </span>
      </p>
    </footer>
  );
}
