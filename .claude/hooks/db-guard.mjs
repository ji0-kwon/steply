// 훅 3: 공유 Supabase(classro-dev)에서 d28_ 로 시작하지 않는 이름을 바꾸지 못하게 한다.
// - 읽기(select 등)는 통과
// - 쓰기(create/alter/drop/insert/update/delete/grant 등)는 대상 이름이 모두 d28_ 일 때만 통과
// - 해석할 수 없는 SQL이나 위험한 도구는 막거나 사용자에게 묻는다
import { readInput, deny, ask } from "./lib.mjs";

const input = readInput();
const tool = String(input.tool_name ?? "").replace(/^mcp__supabase__/, "");
const ti = input.tool_input ?? {};

const ASK_TOOLS = new Set([
  "pause_project", "restore_project", "create_project",
  "create_branch", "delete_branch", "reset_branch", "merge_branch", "rebase_branch",
  "create_edge_function_secret",
]);
if (ASK_TOOLS.has(tool)) {
  ask(`${tool}: 다른 서비스와 함께 쓰는 Supabase 프로젝트에 영향을 줄 수 있는 작업이에요. 사용자가 확인해 주세요.`);
}

if (tool === "deploy_edge_function") {
  if (!/^d28[_-]/i.test(String(ti.name ?? ""))) {
    deny("Edge Function 이름은 d28_(또는 d28-)로 시작해야 해요. 다른 서비스와 겹치지 않게 하려는 규칙이에요.");
  }
  process.exit(0);
}

// 실제 검사는 아래 정의가 모두 준비된 뒤, 파일 맨 끝에서 시작한다.
// ---------------------------------------------------------------------------

function strip(sql) {
  const bodies = [];
  let s = String(sql ?? "")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/--[^\n]*/g, " ");
  s = s.replace(/\$([A-Za-z_]*)\$([\s\S]*?)\$\1\$/g, (_, _tag, body) => {
    bodies.push(body);
    return " BODY ";
  });
  s = s.replace(/'(?:[^']|'')*'/g, " ");
  return { s, bodies };
}

const NAME = String.raw`((?:"[^"]+"|[A-Za-z_][\w$]*)(?:\s*\.\s*(?:"[^"]+"|[A-Za-z_][\w$]*))?)`;
const PATTERNS = [
  new RegExp(
    String.raw`\b(?:create(?:\s+or\s+replace)?|alter|drop)\s+(?:unique\s+)?(?:temp(?:orary)?\s+|unlogged\s+|materialized\s+|recursive\s+|constraint\s+)?(?:table|view|index(?:\s+concurrently)?|sequence|function|procedure|type|trigger|schema|extension|domain|role|user|publication)\s+(?:if\s+(?:not\s+)?exists\s+)?${NAME}`,
    "gi",
  ),
  new RegExp(String.raw`\binsert\s+into\s+${NAME}`, "gi"),
  new RegExp(String.raw`\bdelete\s+from\s+(?:only\s+)?${NAME}`, "gi"),
  new RegExp(String.raw`\bupdate\s+(?:only\s+)?${NAME}\s+set\b`, "gi"),
  new RegExp(String.raw`\btruncate\s+(?:table\s+)?(?:only\s+)?${NAME}`, "gi"),
  new RegExp(String.raw`\balter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${NAME}`, "gi"),
  new RegExp(
    String.raw`\b(?:create\s+policy|alter\s+policy|drop\s+policy|create\s+(?:constraint\s+)?trigger|drop\s+trigger|create\s+(?:unique\s+)?index|comment|grant|revoke)\b[^;]*?\bon\s+(?:table\s+|function\s+|sequence\s+|schema\s+|all\s+tables\s+in\s+schema\s+)?${NAME}`,
    "gi",
  ),
];

function isOurs(raw) {
  const parts = raw.split(".").map((p) => p.trim().replace(/^"|"$/g, ""));
  const base = parts[parts.length - 1];
  const schema = parts.length > 1 ? parts[0] : "public";
  return /^d28_/i.test(base) && schema.toLowerCase() === "public";
}

function check(sql) {
  const { s, bodies } = strip(sql);

  if (
    /\b(set\s+(?:session\s+|local\s+)?role|set\s+session\s+authorization|alter\s+system|copy|pg_read_file|pg_ls_dir|lo_import|lo_export|dblink)\b/i.test(s) ||
    /\bdo\s+(?:BODY|language)\b/i.test(s)
  ) {
    deny("이 SQL은 권한을 바꾸거나 파일·외부에 닿을 수 있어서 자동으로 실행하지 않아요. 사용자가 직접 확인해 주세요.");
  }

  const bad = new Set();
  const unparsable = [];
  const scan = (text) => {
    let found = 0;
    for (const re of PATTERNS) {
      for (const m of text.matchAll(re)) {
        found++;
        if (!isOurs(m[1])) bad.add(m[1].replace(/\s+/g, ""));
      }
    }
    return found;
  };

  for (const st of s.split(";").map((x) => x.trim()).filter(Boolean)) {
    const first = (st.match(/^[A-Za-z]+/)?.[0] ?? "").toLowerCase();
    if (["begin", "commit", "rollback", "end", "start", "set", "reset"].includes(first)) continue;
    const writes = /\b(insert|update|delete|merge)\b/i.test(st);
    const readOnly =
      ["select", "values", "show", "table"].includes(first) ||
      (["with", "explain"].includes(first) && !writes);
    if (readOnly) {
      if (/\b\w+\.(schedule|unschedule|alter_job)\s*\(/i.test(st)) {
        deny("예약 작업(cron)은 이름을 확인할 수 없어서 자동으로 실행하지 않아요. 사용자가 직접 확인해 주세요.");
      }
      continue;
    }
    if (scan(st) === 0) unparsable.push(st.slice(0, 40));
  }

  for (const body of bodies) {
    const b = strip(body).s;
    if (/\bexecute\b/i.test(b)) {
      deny("함수 안에서 SQL을 문자열로 만들어 실행하는 코드는 대상을 확인할 수 없어서 자동으로 실행하지 않아요.");
    }
    scan(b);
  }

  if (bad.size > 0) {
    deny(
      `d28_로 시작하지 않는 이름을 바꾸려고 해요: ${[...bad].join(", ")}. ` +
        "이 DB는 다른 서비스와 함께 써요. 새로 만드는 것은 d28_ 접두사를 붙이고, 다른 서비스의 것은 건드리지 않아요.",
    );
  }
  if (unparsable.length > 0) {
    deny(`이 SQL은 어떤 이름을 바꾸는지 읽어낼 수 없어요(${unparsable.join(" / ")}). 더 단순하게 나누거나 사용자가 직접 확인해 주세요.`);
  }
}

// ---------------------------------------------------------------------------
if (tool === "apply_migration") {
  if (!/^d28_/i.test(String(ti.name ?? ""))) {
    deny("마이그레이션 이름은 d28_로 시작해야 해요. 다른 서비스와 겹치지 않게 하려는 규칙이에요.");
  }
  check(ti.query);
} else if (tool === "execute_sql") {
  check(ti.query);
}
process.exit(0);
