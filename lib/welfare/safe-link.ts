// API가 준 연락처·홈페이지 값을 링크로 바꿀 때, 안전한 것만 통과시킨다.

// 홈페이지: https 주소만 허용한다. "www.example.or.kr"처럼 scheme이 없으면 https://를 붙이고,
// http는 https로 올린다. 그 밖(javascript: 등)은 링크로 쓰지 않는다.
export function toHttpsUrl(value: string): string | null {
  const v = value.trim();
  if (!v || /\s/.test(v)) return null;
  let candidate: string | null = null;
  if (/^https?:\/\//i.test(v)) candidate = v.replace(/^http:\/\//i, "https://");
  else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(v)) candidate = `https://${v}`;
  if (!candidate) return null;
  try {
    const u = new URL(candidate);
    return u.protocol === "https:" && u.hostname.includes(".") ? u.toString() : null;
  } catch {
    return null;
  }
}

// 전화번호: 숫자·+·-·괄호·공백만 있는 값만 tel: 링크로 만든다.
export function toTelHref(value: string): string | null {
  const v = value.trim();
  if (!/^[0-9+\-() ]{3,20}$/.test(v)) return null;
  return `tel:${v.replace(/[^0-9+]/g, "")}`;
}
