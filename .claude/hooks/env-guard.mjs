// 훅 1: 키가 들어 있는 .env 파일을 읽거나 출력하지 못하게 한다.
// (값이 채팅에 남는 사고를 막는다. 있는지 확인하는 ls, test 등은 허용한다.)
import { readInput, deny, segments } from "./lib.mjs";

const input = readInput();
const tool = input.tool_name ?? "";
const ti = input.tool_input ?? {};

const WHY =
  "키가 들어 있는 .env 파일은 읽거나 출력하지 않아요. 값이 채팅에 남을 수 있어서요. " +
  "있는지만 볼 때는 ls로 확인하고, 키를 쓰는 코드는 node --env-file=.env.local 처럼 실행해 주세요.";
const SAFE_NAME = /\.env\.(example|sample|template)$/i;

function isEnvName(p) {
  const base = String(p ?? "").replace(/\\/g, "/").split("/").pop();
  return /^\.env(\..+)?$/.test(base) && !SAFE_NAME.test(base);
}

if (tool === "Read" && isEnvName(ti.file_path)) deny(WHY);
if (
  tool === "Grep" &&
  (isEnvName(ti.path) || /(^|[/*{,])\.env/.test(ti.glob ?? ""))
) {
  deny(WHY);
}

if (tool === "Bash" || tool === "PowerShell") {
  // node --env-file=.env.local 처럼 "파일을 불러와 실행"하는 것은 값을 보여 주지 않으므로 허용한다.
  const cmd = String(ti.command ?? "").replace(/--env-file(?:=|\s+)\S+/g, " ");
  const SAFE_FIRST = new Set([
    "ls", "dir", "test", "stat", "[", "[[", "get-childitem", "gci", "test-path",
  ]);
  const SAFE_GIT = /^git\s+(?:-C\s+\S+\s+)?(check-ignore|status|ls-files)\b/i;
  const ENV_RE = /(?:^|[\s"'=/\\])(\.env(?:\.[A-Za-z0-9_.-]+)?)(?=$|[\s"';|&)<>`])/g;
  const SECRET_VAR =
    /\$\{?[A-Za-z_]*(KEY|SECRET|TOKEN|PASSWORD)[A-Za-z_]*|\$env:\w*(KEY|SECRET|TOKEN|PASSWORD)/i;

  for (const seg of segments(cmd)) {
    const first = (seg.split(/\s+/)[0] ?? "").toLowerCase();

    let mentionsEnvFile = false;
    for (const m of seg.matchAll(ENV_RE)) {
      if (!SAFE_NAME.test(m[1])) mentionsEnvFile = true;
    }
    if (mentionsEnvFile && !SAFE_FIRST.has(first) && !SAFE_GIT.test(seg)) {
      deny(WHY);
    }

    // 환경변수 전체를 쏟아내는 명령
    if (
      first === "printenv" ||
      /^(env|set)$/i.test(seg) ||
      /^(export\s+-p|declare\s+-[a-z]*x[a-z]*)$/i.test(seg) ||
      /\b(get-childitem|gci|ls|dir)\s+env:/i.test(seg) ||
      /\[Environment\]::GetEnvironmentVariable/i.test(seg)
    ) {
      deny(WHY);
    }
    // 비밀 값을 화면에 찍는 명령
    if (/^(echo|printf|write-host|write-output)\b/i.test(seg) && SECRET_VAR.test(seg)) {
      deny(WHY);
    }
  }
}
