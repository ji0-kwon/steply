"use client";

// 로그인하지 않았을 때 맨 위 줄에 보이는 "로그인" 링크.
// 지금 보던 주소를 ?next= 로 실어 보내서, 로그인하면 그 화면으로 돌아오게 한다.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { withNext } from "@/lib/auth/redirect";
import { buttonStyles } from "@/components/ui/Button";

export function LoginLink() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  // 로그인·가입 화면에서는 같은 곳으로 가는 링크가 필요 없다.
  if (pathname === "/login" || pathname === "/signup") return null;

  const here = search ? `${pathname}?${search}` : pathname;
  return (
    <Link href={withNext("/login", here)} className={buttonStyles({ variant: "tertiary" })}>
      로그인
    </Link>
  );
}
