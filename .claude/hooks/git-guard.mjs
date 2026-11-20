// 훅 2: 되돌리기 어렵거나 키 파일이 올라갈 수 있는 위험한 깃 명령을 막는다.
import { readInput, deny, segments } from "./lib.mjs";

const input = readInput();
if (!["Bash", "PowerShell"].includes(input.tool_name)) process.exit(0);

const GIT =
  /^git\s+((?:(?:-C|-c)\s+\S+\s+|--no-pager\s+|--git-dir=\S+\s+|--work-tree=\S+\s+)*)([A-Za-z-]+)\b\s*(.*)$/i;
const tokens = (s) =>
  s.split(/\s+/).map((t) => t.replace(/^["']|["']$/g, "")).filter(Boolean);
const NO = (why) =>
  deny(`${why} 꼭 필요하면 사용자가 직접(입력창에서 ! 로 시작해서) 실행해 주세요.`);

for (const seg of segments(input.tool_input?.command)) {
  const m = seg.match(GIT);
  if (!m) continue;
  const sub = m[2].toLowerCase();
  const args = tokens(m[3]);
  const has = (...xs) => args.some((a) => xs.includes(a));
  const shortFlag = (c) => args.some((a) => /^-[A-Za-z]+$/.test(a) && a.includes(c));

  if (
    ["commit", "push", "merge", "rebase", "cherry-pick", "pull", "am"].includes(sub) &&
    (has("--no-verify", "--no-gpg-sign") || (sub === "commit" && shortFlag("n")))
  ) {
    NO("검사(훅)나 서명을 건너뛰는 옵션은 쓰지 않아요.");
  }

  if (sub === "add" && has(".", "./", "..", "*", ":/", "-A", "--all")) {
    NO("git add . 나 -A 는 쓰지 않아요. 키 파일이 함께 올라갈 수 있어서, 올릴 파일을 하나씩 지정해 주세요.");
  }

  if (sub === "push") {
    if (
      has("--force", "--force-with-lease", "--force-if-includes", "--mirror", "--all", "--delete", "--prune") ||
      args.some((a) => /^-[A-Za-z]*[fd][A-Za-z]*$/.test(a)) ||
      args.some((a) => a.startsWith("+") || a.startsWith(":"))
    ) {
      NO("강제로 올리거나 원격 브랜치를 지우는 push는 하지 않아요.");
    }
    if (args.some((a) => /(^|:|\/)master$/.test(a))) {
      NO("master 브랜치는 이전 연습판이라 건드리지 않아요. 작업 브랜치는 d28-steply예요.");
    }
  }

  if (sub === "reset" && has("--hard")) NO("reset --hard는 작업한 내용을 지울 수 있어서 쓰지 않아요.");
  if (sub === "clean" && !has("-n", "--dry-run") && !shortFlag("n")) {
    NO("git clean은 추적하지 않는 파일을 지울 수 있어서 쓰지 않아요.");
  }
  if (sub === "checkout" && (has(".") || has("-f", "--force") || shortFlag("f"))) {
    NO("checkout으로 변경을 되돌리거나 덮어쓰는 명령은 쓰지 않아요.");
  }
  if (sub === "restore" && has(".") && !has("--staged", "-S")) {
    NO("restore .는 작업한 내용을 지울 수 있어서 쓰지 않아요.");
  }
  if (sub === "switch" && has("-f", "--force", "--discard-changes")) {
    NO("변경을 버리고 브랜치를 옮기는 명령은 쓰지 않아요.");
  }
  if (sub === "branch" && (has("-d", "-D", "--delete") || args.some((a) => /^-[A-Za-z]*D/.test(a)))) {
    NO("브랜치 삭제는 하지 않아요.");
  }
  if (sub === "stash" && ["clear", "drop"].includes(args[0] ?? "")) {
    NO("stash를 지우는 명령은 쓰지 않아요.");
  }
  if (
    sub === "filter-branch" ||
    (sub === "reflog" && has("expire")) ||
    (sub === "gc" && args.some((a) => a.startsWith("--prune")))
  ) {
    NO("깃 기록을 지우는 명령은 쓰지 않아요.");
  }
}
