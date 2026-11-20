// 이전 연습판(설치형 앱)이 같은 주소에 등록해 둔 서비스 워커를 정리하는 파일이다.
// 새 steply는 서비스 워커를 쓰지 않는다. 옛 서비스 워커가 남아 있는 브라우저는
// 같은 주소(/sw.js)의 파일이 바뀐 걸 보고 이 파일로 교체하고, 이 파일은
// 옛 캐시를 모두 지우고, 스스로 등록을 해제하고, 열려 있는 화면을 새로 불러온다.
// (새 방문자에게는 아무 일도 하지 않는다. 등록하는 코드가 없기 때문이다.)
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.registration.unregister();
      const windows = await self.clients.matchAll({ type: "window" });
      windows.forEach((w) => w.navigate(w.url));
    })(),
  );
});
