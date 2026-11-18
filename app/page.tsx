import { getCurrentUser } from "@/lib/current-user";
import { HomeForm } from "./_components/home-form";
import { Icon } from "./_components/icons";
import { InstallPrompt } from "./_components/install-prompt";
import { Logo } from "./_components/logo";
import { TabShell } from "./_components/tab-shell";

export default function HomePage() {
  const user = getCurrentUser();

  return (
    <TabShell>
      {/* 폰에서만 보이는 헤더. 넓은 화면에서는 위쪽 공통 헤더(SiteHeader)가 대신한다 */}
      <header className="flex items-center justify-between px-5 pt-3 md:hidden">
        <Logo />
        {/* 로그인 없이 시작하는 가상 프로필 (PRD §6). 누르는 버튼이 아니라 표시만 한다 */}
        <span className="inline-flex h-11 items-center gap-1.5 rounded-full border-[1.5px] border-line bg-surface pl-3 pr-4 text-[15px] font-bold leading-5">
          <Icon name="user" size={18} />
          {user.nickname}
        </span>
      </header>

      {/* 폰·태블릿: 위아래로 쌓기 / 컴퓨터(1024px~): 왼쪽 소개 + 오른쪽 입력 폼 */}
      <main id="main" tabIndex={-1} className="focus:outline-none flex flex-1 flex-col gap-5 px-5 pb-7 pt-5 md:mx-auto md:w-full md:max-w-[640px] md:gap-8 md:px-8 md:pb-14 md:pt-12 lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center lg:gap-16 lg:pt-16">
        <section className="flex flex-col gap-2 md:gap-3">
          <div className="flex items-end justify-between lg:flex-col lg:items-start lg:gap-6">
            <span className="text-[15px] font-extrabold leading-[22px] text-brand-ink md:text-[17px]">
              한 걸음씩, 부담 없이
            </span>
            <svg
              width="92"
              height="64"
              viewBox="0 0 92 64"
              aria-hidden="true"
              focusable="false"
              className="shrink-0 lg:order-first lg:h-24 lg:w-[138px]"
            >
              {/* 장식 그림: 브랜드색을 단계적으로 진하게 */}
              <rect x="2" y="44" width="26" height="18" rx="6" className="fill-brand-step1" />
              <rect x="30" y="30" width="26" height="32" rx="6" className="fill-brand-step2" />
              <rect x="58" y="16" width="26" height="46" rx="6" className="fill-brand" />
              <circle cx="71" cy="6" r="6" className="fill-ink" />
            </svg>
          </div>
          <h1 className="text-[28px] font-extrabold leading-[38px] tracking-[-0.02em] md:text-[40px] md:leading-[54px] lg:text-[46px] lg:leading-[62px]">
            내가 받을 수 있는 지원,
            <br />1분 안에 찾아봐요
          </h1>
          <p className="text-[16px] leading-[26px] text-ink2 md:text-[18px] md:leading-[30px]">
            나이·지역·상황만 알려주면, 나에게 맞는 지원을 한곳에서 보여줘요.
          </p>
        </section>

        <div className="flex flex-col gap-5">
          <HomeForm />
          <InstallPrompt />
        </div>
      </main>
    </TabShell>
  );
}
