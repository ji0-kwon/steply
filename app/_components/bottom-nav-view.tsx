import Link from "next/link";
import { Icon, type IconName } from "./icons";

export const TABS: ReadonlyArray<{
  href: string;
  label: string;
  icon: IconName;
  isActive: (pathname: string) => boolean;
}> = [
  {
    href: "/",
    label: "홈",
    icon: "home",
    isActive: (p) => p === "/" || p.startsWith("/results"),
  },
  { href: "/browse", label: "분야", icon: "grid", isActive: (p) => p.startsWith("/browse") },
  { href: "/saved", label: "저장", icon: "bookmark", isActive: (p) => p.startsWith("/saved") },
];

/** 아래쪽 탭 모양. pathname 이 null 이면(아직 모를 때) 아무것도 선택하지 않은 모습으로 그린다 */
export function NavView({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="하단 메뉴"
      className="sticky bottom-0 z-40 flex gap-2 border-t border-line bg-surface px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:hidden"
    >
      {TABS.map((tab) => {
        const active = pathname !== null && tab.isActive(pathname);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[14px] leading-5 ${
              active ? "bg-brand-tint font-extrabold text-brand-ink" : "font-semibold text-ink2"
            }`}
          >
            <Icon name={tab.icon} size={24} strokeWidth={active ? 2.2 : 2} />
            {/* 지금 있는 탭은 색 말고 밑줄로도 알린다 */}
            <span className={active ? "underline decoration-2 underline-offset-4" : ""}>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
