"use client";

import { usePathname } from "next/navigation";
import { NavView } from "./bottom-nav-view";

/** 지금 주소를 보고 어느 탭이 선택됐는지 알려 주는 아래쪽 탭 (홈 · 분야 · 저장) */
export function BottomNav() {
  return <NavView pathname={usePathname()} />;
}
