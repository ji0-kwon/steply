// Steply 서비스 워커 (앱이 인터넷 없이도 최소한 열리게 해 주는 작은 프로그램)
//
// 원칙: 온라인이면 항상 서버에서 새 화면을 먼저 받는다 (network-first).
//       인터넷이 끊겼을 때만 저장해 둔 화면을 보여 주고, 그것도 없으면 offline.html 을 보여 준다.
//       → 새 버전을 배포해도 옛날 화면에 갇히지 않는다.
// 하지 않는 것: 쓰기(POST, 저장 서버 액션)와 다른 주소(Supabase 등)는 건드리지 않는다.
//               저장·찾기는 인터넷이 될 때만 된다.

const VERSION = "steply-v1";
const PAGES = `${VERSION}-pages`;
const ASSETS = `${VERSION}-assets`;
const OFFLINE_URL = "/offline.html";
const MAX_PAGES = 30; // 저장해 두는 화면 수 (넘으면 오래된 것부터 지운다)

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add(OFFLINE_URL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

// 화면(주소 이동): 서버 먼저 → 실패하면 저장해 둔 화면 → 그것도 없으면 안내 화면
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const type = response.headers.get("content-type") || "";
    if (response.ok && type.includes("text/html")) {
      const cache = await caches.open(PAGES);
      await cache.put(request, response.clone());
      await trim(cache, MAX_PAGES);
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    const offline = await caches.match(OFFLINE_URL);
    return offline || new Response("인터넷이 끊겼어요.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}

// 이름에 해시가 붙은 정적 파일(/_next/static/…)과 아이콘: 한 번 받으면 그대로 쓴다
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(ASSETS);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return; // 저장 같은 쓰기는 항상 서버로
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase 같은 다른 주소는 건드리지 않는다
  if (url.pathname === "/sw.js") return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || /^\/(icon-|apple-icon|favicon)/.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});
