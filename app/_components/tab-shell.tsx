import { Suspense } from "react";
import { BottomNav } from "./bottom-nav";
import { NavView } from "./bottom-nav-view";

/** 아래쪽 탭이 필요한 화면(홈·목록·분야·저장)을 감싸는 틀: 본문 → 아래쪽 탭 */
export function TabShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="flex flex-1 flex-col">{children}</div>
      {/* 주소를 읽는 부품은 Suspense 로 감싼다. 읽는 동안에는 선택 표시 없는 탭을 먼저 보여 준다 */}
      <Suspense fallback={<NavView pathname={null} />}>
        <BottomNav />
      </Suspense>
    </>
  );
}
