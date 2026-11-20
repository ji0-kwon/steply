import type { Metadata } from "next";
import { Nunito, Noto_Sans_KR } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AuthNav } from "@/components/auth-nav";
import "./globals.css";

// 글꼴은 빌드할 때 내려받아 우리 서버에서 준다(방문자의 브라우저가 구글 서버로 요청하지 않는다).
// 한글 글꼴은 번호가 붙은 조각이 많아서 미리 불러오지 않고(preload: false), 화면에 나온 글자의 조각만 받는다.
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});
const notoKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "steply",
  description: "혼자 알아보기 막막할 때, 나에게 맞는 지원제도를 같이 찾아봐요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${nunito.variable} ${notoKR.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-body-1 text-text-primary antialiased">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-4 md:px-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md text-h3 font-extrabold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            steply
          </Link>
          {/* 로그인 상태는 요청 시점에 읽는 값이라 Suspense 안에서 보여 준다.
              자리를 미리 잡아 두어 로그인/로그아웃 글자가 들어올 때 화면이 흔들리지 않게 한다. */}
          <Suspense fallback={<span aria-hidden className="inline-block h-11 w-24" />}>
            <AuthNav />
          </Suspense>
        </header>
        {children}
      </body>
    </html>
  );
}
