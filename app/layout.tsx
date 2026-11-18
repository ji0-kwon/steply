import type { Metadata, Viewport } from "next";
import { Nunito, Noto_Sans_KR } from "next/font/google";
import { Suspense } from "react";
import { OfflineBanner } from "./_components/offline-banner";
import { PwaRegister } from "./_components/pwa-register";
import { SiteHeader } from "./_components/site-header";
import { SiteHeaderView } from "./_components/site-header-view";
import { ToastProvider } from "./_components/toast";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// 로고 글자(Steply)에만 쓰는 글꼴
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Steply · 나에게 맞는 지원 찾기",
  description: "나이·지역·상황만 알려주면, 나에게 맞는 지원을 한곳에서 보여줘요.",
  applicationName: "Steply",
  // 아이폰 홈 화면에서 앱으로 열 때의 이름과 모양
  appleWebApp: { capable: true, title: "Steply", statusBarStyle: "default" },
  formatDetection: { telephone: false }, // 숫자를 전화번호로 착각해 링크로 바꾸지 않게
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f4f0", // 앱 배경색과 같게
  viewportFit: "cover", // 아이폰의 둥근 모서리·아래 홈 바까지 화면을 쓴다 (아래 여백은 env(safe-area-inset-bottom)으로 확보)
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-full">
        <ToastProvider>
          {/* 키보드 사용자가 매번 헤더를 지나지 않고 본문으로 바로 가는 링크 (Tab 첫 번째에 나타난다) */}
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-xl focus:bg-ink focus:px-4 focus:py-3 focus:text-[15px] focus:font-bold focus:text-white"
          >
            본문으로 건너뛰기
          </a>
          <PwaRegister />
          <div className="flex min-h-dvh flex-col">
            <OfflineBanner />
            {/* 폰: 폭 480px 열 / 태블릿·컴퓨터(768px~): 폭 1120px 까지 넓어짐 */}
            <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col bg-paper sm:shadow-[0_0_0_1px_var(--line)] md:max-w-[1120px] md:shadow-none">
              <Suspense fallback={<SiteHeaderView pathname={null} />}>
                <SiteHeader />
              </Suspense>
              {children}
            </div>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
