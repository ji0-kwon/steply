"use client";

import { usePathname } from "next/navigation";
import { SiteHeaderView } from "./site-header-view";

/** 지금 주소를 보고 어느 메뉴가 선택됐는지 알려 주는 위쪽 헤더 */
export function SiteHeader() {
  return <SiteHeaderView pathname={usePathname()} />;
}
