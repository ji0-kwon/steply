// 복지로 API의 XML(구조가 단순함)을 읽는 작은 도구. 새 라이브러리 없이 쓴다.
// 화면에는 항상 글자로만 보여 주고(React가 알아서 이스케이프), HTML로 넣지 않는다.

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(s: string): string {
  return s
    // API가 줄바꿈 대신 보내는 "&#13;"는 줄바꿈으로 바꾼다(뒤에 \n이 붙어 와도 한 번만).
    .replace(/&#(?:13|x0?d);\r?\n?/gi, "\n")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, g: string) => {
      if (g[0] === "#") {
        const code = g[1].toLowerCase() === "x" ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
        try {
          return String.fromCodePoint(code);
        } catch {
          return "";
        }
      }
      return NAMED[g.toLowerCase()] ?? m;
    });
}

// 화면에 보여 줄 글로 정리한다: 엔티티 풀기, <br> → 줄바꿈, 나머지 태그 제거, 공백 정리.
export function cleanText(s: string): string {
  return decodeEntities(s)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function tagText(xml: string, name: string): string {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? cleanText(m[1]) : "";
}

export function blocks(xml: string, name: string): string[] {
  return [...xml.matchAll(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "g"))].map((m) => m[1]);
}
