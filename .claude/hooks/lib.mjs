// 안전 훅 3개가 함께 쓰는 작은 도구 모음.
import { readFileSync } from "node:fs";

export function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

// 도구 실행 전에 막거나(deny) 사용자에게 물어보게(ask) 한다.
function decide(permissionDecision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision,
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}
export const deny = (reason) => decide("deny", reason);
export const ask = (reason) => decide("ask", reason);

// 한 줄에 이어 붙인 명령(;  &&  ||  |  줄바꿈)을 하나씩 나눈다.
export function segments(command) {
  return String(command ?? "")
    .split(/\r?\n|;|&&|\|\||\||&/)
    .map((s) => s.trim())
    .filter(Boolean);
}
