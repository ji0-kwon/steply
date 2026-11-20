"use client";

// 로그인하지 않았을 때 맨 위 줄에 보이는 "로그인" 링크.
// 지금 보던 주소를 ?next= 로 실어 보내서, 로그인하면 그 화면으로 돌아오게 한다.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { withNext } from "@/lib/auth/redirect";

export function LoginLink() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  // 로그인·가입 화면에서는 같은 곳으로 가는 링크가 필요 없다.
  if (pathname === "/login" || pathname === "/signup") return null;

  const here = search ? `${pathname}?${search}` : pathname;
  return (
    <Link
      href={withNext("/login", here)}
      className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-zinc-900 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-50 dark:focus-visible:outline-zinc-50"
    >
      로그인
    </Link>
  );
}
