import type { MetadataRoute } from "next";

// 폰 홈 화면에 설치될 때의 이름·모양. 아이콘은 public/ 에 있다.
// 배경·테마색은 앱 배경(--paper #f5f4f0)과 같게 해서 열릴 때 번쩍이지 않게 한다.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Steply · 나에게 맞는 지원 찾기",
    short_name: "Steply",
    description: "나이·지역·상황만 알려주면, 나에게 맞는 지원을 한곳에서 보여줘요.",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f4f0",
    theme_color: "#f5f4f0",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // 안드로이드가 아이콘 모양을 깎아도 심볼이 잘리지 않는 꽉 찬 사각형
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
