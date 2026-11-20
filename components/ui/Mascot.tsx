import Image from "next/image";
import { cn } from "./cn";

export type MascotState = "default" | "happy" | "thinking" | "sleepy" | "encouraging" | "surprised";

// 캐릭터는 빈 화면·온보딩·완료·오류·대기에서만, 한 화면에 한 마리만 쓴다(디자인 규칙).
// label을 주면 그림이 정보를 담는다는 뜻이고, 없으면 장식이라 화면 읽기 도구가 건너뛴다.
export function Mascot({
  state = "default",
  size = 160,
  label,
  className,
}: {
  state?: MascotState;
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <Image
      src={`/characters/mascot-${state}.svg`}
      width={size}
      height={Math.round(size * 1.1)}
      alt={label ?? ""}
      unoptimized
      className={cn("h-auto", className)}
    />
  );
}
