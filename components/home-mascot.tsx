import Image from "next/image";

// 첫 화면 전용 3D 캐릭터. 움직임은 CSS만 쓰므로 서버 컴포넌트로 둔다.
// 1) 처음에 살짝 떠오르며 나타나고  2) 이후 4초 주기로 세 번 둥실거린 뒤 멈추며  3) 바닥 그림자가 그에 맞춰 줄었다 커진다.
// 고르는 동안 눈길이 선택지로 가도록 계속 반복하지 않는다(사용자 승인한 첫 화면 모션).
// 장식 그림이라 alt를 비워 화면 읽기 도구가 건너뛴다. '동작 줄이기'를 켜면 globals.css 규칙(.mascot-*)으로 멈춘다.
export function HomeMascot() {
  return (
    <div className="mascot-enter relative w-28 md:w-48">
      <div className="mascot-float">
        <Image
          src="/characters/mascot-3d-default.png"
          alt=""
          width={192}
          height={192}
          loading="eager"
          fetchPriority="high"
          className="relative z-10 h-auto w-full select-none"
          draggable={false}
        />
      </div>
      {/* 바닥 그림자: mascot-3d-default.png의 발바닥(그림 높이의 약 87%)에 그림자 가운데(약 88~89%)가 오도록 top 85%로 둔다.
          첫 화면 그림을 바꾸면 top 값도 새 그림의 발 위치에 맞춰 다시 맞춘다. */}
      <div
        aria-hidden="true"
        className="mascot-shadow absolute left-1/2 top-[85%] h-2.5 w-[38%] -translate-x-1/2 rounded-[50%] bg-primary/20 blur-[3px]"
      />
    </div>
  );
}
