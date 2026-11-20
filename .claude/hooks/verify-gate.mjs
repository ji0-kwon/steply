// Stop 훅: 화면·기능 코드가 바뀌었는데 아직 검증하지 않았다면,
// 멈추지 못하게 하고 po-check, ux-review 두 에이전트를 부르라고 알려 준다.
// 같은 상태에서는 한 번만 막는다(무한 반복 방지). 코드가 다시 바뀌면 다시 막는다.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const WATCH = ["app", "components", "lib", "data", "proxy.ts"];
const STATE = ".claude/.verify-state";

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

try {
  const input = readStdin();
  if (input.stop_hook_active) process.exit(0);

  const out = execFileSync(
    "git",
    ["status", "--porcelain", "-uall", "--", ...WATCH],
    { encoding: "utf8" },
  );
  const files = out
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3).replace(/^"|"$/g, ""))
    .filter((f) => /\.(tsx?|css|mjs|json)$/.test(f))
    .sort();
  if (files.length === 0) process.exit(0);

  const hash = createHash("sha1");
  for (const f of files) {
    hash.update(f);
    if (existsSync(f)) hash.update(readFileSync(f));
  }
  const digest = hash.digest("hex");

  const before = existsSync(STATE) ? readFileSync(STATE, "utf8").trim() : "";
  if (before === digest) process.exit(0);
  writeFileSync(STATE, digest);

  const reason = [
    "화면 또는 기능 코드가 바뀌었는데 아직 검증하지 않았어요.",
    "화면/기능 하나를 완성한 상태라면: po-check 에이전트와 ux-review 에이전트를 **한 번에 둘 다** 호출해서 검증하세요.",
    "- 두 에이전트에게 아래 변경 파일 목록을 알려 주세요. (코드는 고치지 않고 표로만 보고합니다.)",
    "- 두 결과 표를 사용자에게 그대로 보여 주고, 고칠지는 사용자에게 물으세요. 마음대로 고치지 마세요.",
    "아직 화면/기능이 끝나지 않았다면 검증은 건너뛰고, 지금 어디까지 했는지만 말하세요.",
    "",
    "변경 파일:",
    ...files.map((f) => `- ${f}`),
  ].join("\n");

  process.stdout.write(JSON.stringify({ decision: "block", reason }));
} catch {
  // git이 없거나 저장소가 아니면 조용히 넘어간다.
  process.exit(0);
}
