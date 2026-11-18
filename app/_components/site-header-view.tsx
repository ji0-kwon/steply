import Link from "next/link";
import { getCurrentUser } from "@/lib/current-user";
import { TABS } from "./bottom-nav-view";
import { Icon } from "./icons";
import { Logo } from "./logo";

/**
 * 넓은 화면(태블릿·컴퓨터)에서만 보이는 위쪽 헤더: 로고 · 메뉴 · 프로필.
 * 좁은 화면(폰)에서는 아래쪽 탭이 같은 일을 한다.
 * pathname 이 null 이면(아직 모를 때) 선택 표시 없이 그린다.
 */
export function SiteHeaderView({ pathname }: { pathname: string | null }) {
  const user = getCurrentUser();
  return (
    <header className="hidden h-[72px] flex-none items-center justify-between border-b border-line px-8 md:flex">
      <Link href="/" aria-label="Steply 홈">
        <Logo />
      </Link>

      <nav aria-label="주요 메뉴" className="flex items-center gap-1">
        {TABS.map((tab) => {
          const active = pathname !== null && tab.isActive(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-[16px] leading-6 hover:bg-soft ${
                active ? "bg-brand-tint font-extrabold text-brand-ink hover:bg-brand-tint" : "font-semibold text-ink2"
              }`}
            >
              <Icon name={tab.icon} size={20} strokeWidth={active ? 2.2 : 2} />
              <span className={active ? "underline decoration-2 underline-offset-4" : ""}>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* 로그인 없이 시작하는 가상 프로필. 누르는 버튼이 아니라 표시만 한다 */}
      <span className="inline-flex h-11 items-center gap-1.5 rounded-full border-[1.5px] border-line bg-surface pl-3 pr-4 text-[15px] font-bold leading-5">
        <Icon name="user" size={18} />
        {user.nickname}
      </span>
    </header>
  );
}
