"use client";

// 불러오기에 실패했을 때 "다시 해볼까?" 버튼. 화면을 새로 불러오고, 실패는 캐시되지 않아서 다시 시도된다.
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export function RetryButton({
  variant = "primary",
  children = "다시 해볼까?",
}: {
  variant?: "primary" | "secondary" | "tertiary";
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button variant={variant} loading={pending} onClick={() => start(() => router.refresh())}>
      {children}
    </Button>
  );
}
