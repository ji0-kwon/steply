# Steply 데이터베이스 설계 (DB.md) — 초안

> 상태: **표 4개를 classro-dev 에 적용함** (마이그레이션 `steply_create_tables`, 2026-11-18). **실제 데이터 93개로 교체함** (2026-11-18, 복지로 중앙부처 복지서비스 API → `scripts/import-welfare.mjs`). 가상 샘플 19개(`seed-samples.sql`)는 삭제했다. `source_id`(복지로 서비스 ID) 열을 추가했다.
> 대상 프로젝트: Supabase **classro-dev** (id `ztridskojrwvfudwokke`, 서울 리전)
> 이미 있는 표 `cars`, `rentals`, `rooms`, `reservations` 는 건드리지 않는다. 새 표는 모두 `steply_` 로 시작한다.

## 1. 표 4개

| 표 | 역할 | 누가 읽고 쓰나 |
|---|---|---|
| `steply_programs` | 제도 정보 (샘플 15~20개로 시작) | 브라우저(공개 키): **읽기만** |
| `steply_saved` | 저장 목록 | 브라우저(공개 키): 읽기·저장·해제 |
| `steply_push_subscriptions` | 알림 받을 기기 | **서버만** (service role 키) |
| `steply_push_log` | 보낸 알림 기록 (중복 발송 방지) | **서버만** (service role 키) |

가상 프로필의 고정 ID는 `steply-demo-minjun` (코드에서는 `lib/current-user.ts` 한 곳에만 둔다).

## 2. PRD 규칙 ↔ DB 제약 대응

| PRD 규칙 | DB가 막아 주는 것 |
|---|---|
| R1 (나이) | `age_min`, `age_max` 는 0 이상 100 이하, 최소 ≤ 최대 |
| R1 (지역) | `region` 은 17개 시·도 + `전국 공통` 만 허용 |
| R1 (상황) | `situation_tags` 는 5개 태그 목록 안의 값만 허용 (비어도 됨) |
| F3 (분야) | `category` 는 상담·학습·생활·일 경험 만 허용 |
| F4 (설명) | `summary` 는 비울 수 없고 1~200자 |
| R2 (필수 표시) | 제도명·나이·지역·분야·기준일·공식 링크·마지막 확인일은 **비울 수 없음**. 공식 링크는 `http(s)://` 로 시작해야 함 |
| R4 (상시) | `deadline` 만 비울 수 있고, 비우면 "상시" |
| R6 (예시) | `is_sample` 은 비울 수 없고 기본값 참 |
| R7 (수집 금지) | 닉네임·이름·연락처 같은 칸 자체가 없다. 저장 표의 사용자 값은 `steply-demo-minjun` 하나만 허용 |
| R10 (한 번만 발송) | `steply_push_log` 에 (저장, 종류) 조합이 유일 |
| R12 (끄면 삭제) | 알림 기기 주소는 `endpoint` 가 유일, 끄면 행을 지운다 |

규칙은 화면 → 서버 → DB 3겹에서 검사한다. 화면만 믿으면 우회할 수 있어서, 위 제약은 DB가 마지막으로 막는다.
R3(오래된 정보), R4의 D-day 계산, R5(정렬)는 날짜에 따라 매일 달라지는 값이라 DB가 아니라 서버 코드가 서버 시계로 계산한다.

## 3. 보안 (RLS = 행 단위 보안)

로그인이 없어서 브라우저의 공개 키는 **누구나** 가지고 있다. 그래서 의도를 이렇게 정했다.

| 표 | RLS | 브라우저가 할 수 있는 것 |
|---|---|---|
| `steply_programs` | 켬 | 읽기만. 추가·수정·삭제 불가 (제도 입력은 SQL이나 Supabase 화면에서만) |
| `steply_saved` | 켬 | `user_key = 'steply-demo-minjun'` 인 행만 읽기·추가·삭제. **의도된 공개**다 (PRD R9). 수정(update)은 없음 |
| `steply_push_subscriptions` | 켬, **정책 없음** | 아무것도 못 함. 서버(service role)만 접근 |
| `steply_push_log` | 켬, **정책 없음** | 아무것도 못 함. 서버(service role)만 접근 |

- 알림 기기 주소는 노출되면 곤란해서 공개 키로는 읽지도 못하게 막았다.
- 저장 표는 누구나 읽고 쓸 수 있지만 안에는 제도 번호와 가상 프로필 ID뿐이다. 진짜 로그인이 생기면 이 정책을 "내 행만"으로 바꿔야 한다.
- service role 키는 모든 보안 정책을 건너뛰는 서버 전용 열쇠다. `.env.local` 과 Vercel 환경변수에만 두고, `NEXT_PUBLIC_` 을 붙이지 않는다. 코드·문서·커밋에 적지 않는다.

## 4. SQL (마이그레이션 이름: `steply_create_tables`)

```sql
-- 1) 제도 정보
create table public.steply_programs (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (length(btrim(name)) > 0),
  summary         text not null check (length(btrim(summary)) between 1 and 200),  -- 한두 문장 설명
  age_min         integer not null check (age_min between 0 and 100),
  age_max         integer not null check (age_max between 0 and 100),
  region          text not null check (region in (
                    '서울','부산','대구','인천','광주','대전','울산','세종','경기',
                    '강원','충북','충남','전북','전남','경북','경남','제주','전국 공통')),
  situation_tags  text[] not null default '{}'
                    check (situation_tags <@ array[
                      '검정고시 준비','진로 탐색','일 경험 원함','경제적 어려움','마음 돌봄 필요']::text[]),
  category        text not null check (category in ('상담','학습','생활','일 경험')),
  deadline        date,                                   -- 비우면 '상시'
  as_of_date      date not null,                          -- 기준일
  official_url    text not null check (official_url ~ '^https?://'),
  last_checked_on date not null,                          -- 마지막 확인일
  is_sample       boolean not null default true,          -- 예시 데이터 여부
  created_at      timestamptz not null default now(),
  constraint steply_programs_age_order check (age_min <= age_max)
);

-- 2) 저장 목록
create table public.steply_saved (
  id          uuid primary key default gen_random_uuid(),
  user_key    text not null check (user_key = 'steply-demo-minjun'),
  program_id  uuid not null references public.steply_programs(id) on delete cascade,
  saved_at    timestamptz not null default now(),
  unique (user_key, program_id)
);
create index steply_saved_program_idx on public.steply_saved (program_id);

-- 3) 알림 받을 기기 (서버만 접근)
create table public.steply_push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_key    text not null check (user_key = 'steply-demo-minjun'),
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  created_at  timestamptz not null default now()
);

-- 4) 보낸 알림 기록 (서버만 접근)
create table public.steply_push_log (
  id        uuid primary key default gen_random_uuid(),
  saved_id  uuid not null references public.steply_saved(id) on delete cascade,
  kind      text not null check (kind in ('d3','d0')),   -- 3일 전 / 당일
  sent_at   timestamptz not null default now(),
  unique (saved_id, kind)
);

-- 5) 보안 정책
alter table public.steply_programs           enable row level security;
alter table public.steply_saved              enable row level security;
alter table public.steply_push_subscriptions enable row level security;
alter table public.steply_push_log           enable row level security;

create policy "steply_programs_read" on public.steply_programs
  for select to anon, authenticated using (true);

create policy "steply_saved_read" on public.steply_saved
  for select to anon, authenticated using (user_key = 'steply-demo-minjun');
create policy "steply_saved_insert" on public.steply_saved
  for insert to anon, authenticated with check (user_key = 'steply-demo-minjun');
create policy "steply_saved_delete" on public.steply_saved
  for delete to anon, authenticated using (user_key = 'steply-demo-minjun');

-- steply_push_subscriptions, steply_push_log 에는 일부러 정책을 만들지 않는다.
-- (RLS만 켜면 공개 키로는 접근 불가, service role 키만 접근 가능)
```

`steply_programs_read` 의 `using (true)` 는 "제도 정보는 누구나 읽어도 된다"는 의도된 설정이다. Supabase 보안 점검(advisors)이 이 줄에 경고를 낼 수 있는데, 읽기 전용 공개 정보라서 문제 없다고 판단한다.

## 5. 되돌리는 방법

이 마이그레이션이 만든 것은 `steply_` 표 4개뿐이라, 아래 SQL로 모두 지울 수 있다. 다른 수업 표에는 영향이 없다.

```sql
drop table if exists public.steply_push_log;
drop table if exists public.steply_push_subscriptions;
drop table if exists public.steply_saved;
drop table if exists public.steply_programs;
```

(표를 지우면 안에 들어 있던 데이터도 사라진다. 실행은 사용자가 요청할 때만 한다.)

## 6. 적용 후 확인할 것

1. `list_tables` 로 `steply_` 표 4개가 보이고 기존 표 4개는 그대로인지
2. 일부러 어긴 값이 거절되는지 (예: 나이 최소 > 최대, 없는 지역, `http` 로 시작하지 않는 링크, 다른 `user_key`)
3. 공개 키로 `steply_push_subscriptions` 를 읽으면 막히는지
4. Supabase 보안 점검(advisors) 실행

## 7. 다음에 이어질 것

- **샘플 제도 15~20개 입력**: 표를 만든 다음, SQL을 따로 보여 드리고 승인받은 뒤 넣는다. (지역·분야·상황이 골고루, 마감일 있음/없음/지남, 90일 넘게 안 본 것 포함)
- `lib/database.types.ts`: 적용 후 Supabase 타입 생성 도구로 만든다.
- `lib/supabase.ts`, `.env.local`: 프로젝트 주소와 공개 키는 Supabase에서 조회해서 넣는다. service role 키·VAPID 비밀키는 푸시 기능을 만들 때 따로 승인받는다.

## 8. 실제 데이터 가져오기 (복지로 중앙부처 복지서비스)

- **출처:** 공공데이터포털 15090532 "한국사회보장정보원_중앙부처복지서비스" (무료, 이용허락 제한 없음). 인증키는 `.env.local`의 `DATA_GO_KR_SERVICE_KEY` (서버·스크립트 전용, `NEXT_PUBLIC_` 금지).
- **방법:** `node --env-file=.env.local scripts/import-welfare.mjs <출력폴더>` 를 실행하면 `welfare-import.json`(확인용)과 `welfare-import.sql`(DB 입력용)이 만들어진다. 스크립트는 DB에 쓰지 않는다. SQL 을 검토한 뒤 Supabase 에서 실행한다(`source_id` 가 같으면 갱신).
- **열 매핑:** 제도명=servNm, 설명=servDgst(200자까지), 지역=`전국 공통`(중앙부처 서비스), 마감일=비움(상시), 기준일·마지막 확인일=가져온 날, 공식 링크=servDtlLink(복지로 상세), 나이 범위=나이(9~24)별로 조회해서 계산, 분야·상황 태그=이름·요약·관심주제 키워드로 분류(애매하면 태그를 비움).
- **한계:** 지역별 제도와 마감일이 없다. 청소년 전용이 아닌 서비스(장애인·북한이탈주민 등 특정 집단)도 섞여 있다.
- **다시 가져오기:** 같은 스크립트로 다시 만들어 실행하면 같은 `source_id` 는 갱신되고 새 것만 추가된다. 사라진 서비스를 지우는 것은 아직 자동이 아니다.
