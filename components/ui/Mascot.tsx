import Image from "next/image";
import { cn } from "./cn";

export type MascotState = "default" | "happy" | "thinking" | "sleepy" | "encouraging" | "surprised";

// 3D 캐릭터 그림은 모두 640×640 정사각형, 배경은 투명.
// thinking 그림만 원본에서 캐릭터가 칸을 꽉 채우고 발이 잘려 있다.
// 그래서 다른 표정과 크기가 맞도록 80%로 줄이고, 아래쪽을 흐리게 사라지게 해 잘린 끝이 덜 보이게 한다.
const thinkingFix = "scale-[0.8] [mask-image:linear-gradient(to_bottom,black_80%,transparent)]";

// 캐릭터는 빈 화면·온보딩·완료·오류·대기에서만, 한 화면에 한 마리만 쓴다(디자인 규칙).
// label을 주면 그림이 정보를 담는다는 뜻이고, 없으면 장식이라 화면 읽기 도구가 건너뛴다.
export function Mascot({
  state = "default",
  size = 160,
  label,
  eager = false,
  className,
}: {
  state?: MascotState;
  size?: number;
  label?: string;
  /** 잠깐만 보이는 화면(불러오는 중)에서는 그림을 바로 받아 빈 칸으로 남지 않게 한다 */
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={`/characters/mascot-3d-${state}.png`}
      width={size}
      height={size}
      alt={label ?? ""}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={cn(
        "h-auto select-none",
        state === "thinking" && thinkingFix,
        className,
      )}
    />
  );
}
