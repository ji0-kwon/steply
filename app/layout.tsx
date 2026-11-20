import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AuthNav } from "@/components/auth-nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Steply",
  description: "혼자 알아보기 막막할 때, 나에게 맞는 지원제도를 같이 찾아봐요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="flex items-center justify-between border-b border-zinc-300 px-4 py-1 dark:border-zinc-700">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-base font-semibold text-zinc-900 dark:text-zinc-50"
          >
            Steply
          </Link>
          {/* 로그인 상태는 요청 시점에 읽는 값이라 Suspense 안에서 보여 준다.
              자리를 미리 잡아 두어 로그인/로그아웃 글자가 들어올 때 화면이 흔들리지 않게 한다. */}
          <Suspense fallback={<span aria-hidden className="inline-block h-11 w-20" />}>
            <AuthNav />
          </Suspense>
        </header>
        {children}
      </body>
    </html>
  );
}
