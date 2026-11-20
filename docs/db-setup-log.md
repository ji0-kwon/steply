# DB 만들기와 시험 기록

- **날짜:** 2026-11-20
- **프로젝트:** Supabase `classro-dev` (`ztridskojrwvfudwokke`, 다른 서비스와 함께 쓰는 DB)
- **만든 것:** 테이블 `public.d28_saved_programs`, 함수 `public.d28_limit_saved_programs`, 트리거 `d28_saved_programs_limit`
- **마이그레이션 이름:** `d28_create_saved_programs` (SQL은 `db.md`의 초안과 같다)
- **기준 문서:** `db.md`

> 시험 SQL은 모두 다시 실행해도 데이터가 남지 않는다. 거절돼야 하는 시험은 에러가 나는 것이 정상이다.
> 아래 기록에는 다른 사용자의 계정 ID가 보이지 않게 뺐다.

---

## 1. 만들기 전 확인

**이름이 겹치는지 조회** (읽기만 했다)

```sql
select 'table', schemaname || '.' || tablename from pg_tables where tablename ilike 'd28%'
union all select 'function', n.nspname || '.' || p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proname ilike 'd28%'
union all select 'trigger', tgname from pg_trigger where tgname ilike 'd28%' and not tgisinternal
union all select 'index', schemaname || '.' || indexname from pg_indexes where indexname ilike 'd28%'
union all select 'bucket', id from storage.buckets where id ilike 'd28%'
union all select 'migration', name from supabase_migrations.schema_migrations where name ilike 'd28%';
```

**결과:** 빈 목록. `d28_`로 시작하는 것이 하나도 없어서 만들어도 겹치지 않는다. ✅

**보안 점검(advisors) 기준선:** 경고 5종이 이미 있었고 모두 다른 서비스의 것이다(`bookshare_*`, `steply_*` 연습판, `rent_car` 등, 비밀번호 유출 검사 꺼짐). `d28_` 관련은 없었다.

---

## 2. 구조 확인 (만든 직후, 읽기만)

| # | 확인한 것 | 결과 | 판정 |
|---|---|---|---|
| 1 | 열 4개: `id`, `user_id`, `program_id`, `created_at` | 4개뿐이다. 이름·학교·전화번호·사유 열이 없다. 모두 `NOT NULL`. `user_id` 기본값은 `auth.uid()` | ✅ |
| 2 | 행 수준 보안(RLS) 켜짐 | `rls_on = true` | ✅ |
| 3 | 접근 규칙 3개 | 읽기·추가·삭제 모두 `authenticated`만, 조건은 `user_id = auth.uid()` (추가는 `with check`). 수정 규칙 없음 | ✅ |
| 4 | 권한 | `anon`: 읽기·추가·수정·삭제 모두 `false`. `authenticated`: 읽기·추가·삭제 `true`, **수정 `false`** | ✅ |
| 5 | 제약 4개 | 기본키, `user_id`→`auth.users` 외래키(`on delete cascade`), `unique (user_id, program_id)`, `program_id` 모양 검사 | ✅ |
| 6 | 트리거 | `d28_saved_programs_limit` (행 추가 전, 100개 상한) | ✅ |

사용한 SQL:

```sql
-- 1 열
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'd28_saved_programs' order by ordinal_position;
-- 2 RLS
select c.relrowsecurity as rls_on from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'd28_saved_programs';
-- 3 접근 규칙
select policyname, cmd, roles, qual, with_check from pg_policies
where schemaname = 'public' and tablename = 'd28_saved_programs';
-- 4 권한
select r.role_name,
  has_table_privilege(r.role_name, 'public.d28_saved_programs', 'select') as can_select,
  has_table_privilege(r.role_name, 'public.d28_saved_programs', 'insert') as can_insert,
  has_table_privilege(r.role_name, 'public.d28_saved_programs', 'update') as can_update,
  has_table_privilege(r.role_name, 'public.d28_saved_programs', 'delete') as can_delete
from (values ('anon'), ('authenticated')) as r(role_name);
-- 5 제약
select conname, contype, pg_get_constraintdef(oid) from pg_constraint
where conrelid = 'public.d28_saved_programs'::regclass;
-- 6 트리거
select tgname, pg_get_triggerdef(oid) from pg_trigger
where tgrelid = 'public.d28_saved_programs'::regclass and not tgisinternal;
```

---

## 3. 규칙이 실제로 거절하는지 (db.md "DB가 막는 규칙")

다른 서비스에 이미 있는 계정 1개의 ID를 `(select id from auth.users limit 1)`로 빌려 쓰고, 모두 되돌려지는 방식으로 시험했다. 시험 뒤 `select count(*) from public.d28_saved_programs`는 **0**이었다.

| # | 시험 | 기대 | 실제 결과 | 판정 |
|---|---|---|---|---|
| T1 | `program_id`가 빈 문자열(`''`) | 거절 | `23514` 모양 검사 위반 | ✅ |
| T2 | `program_id`가 41자 | 거절 | `23514` 모양 검사 위반 | ✅ |
| T3 | `program_id`에 공백·특수문자(`bad id!`) | 거절 | `23514` 모양 검사 위반 | ✅ |
| T4 | `program_id`가 비어 있음(null) | 거절 | `23502` not-null 위반 | ✅ |
| T5 | `user_id`를 안 넣음(로그인 정보 없이 저장) | 거절 | `23502` user_id가 null이라 not-null 위반 | ✅ |
| T6 | 존재하지 않는 사용자 ID로 저장 | 거절 | `23503` 외래키 위반 | ✅ |
| T7 | 같은 제도를 두 번 저장 | 두 번째 거절 | `23505` 중복 키 위반 | ✅ |
| T8 | 한 사람이 101번째 저장 (100개를 넣은 뒤) | 101번째 거절 | `P0001` `d28_saved_programs limit reached` | ✅ |
| T9 | 정상 저장(`WLF00001138`) | 성공 | 1행 저장, `user_id`와 `created_at`이 자동으로 채워짐 | ✅ |

시험 SQL 예 (T7, 중복):

```sql
begin;
insert into public.d28_saved_programs (user_id, program_id) select id, 'WLF00001138' from auth.users limit 1;
insert into public.d28_saved_programs (user_id, program_id) select id, 'WLF00001138' from auth.users limit 1;
rollback;
```

시험 SQL 예 (T8, 100개 상한):

```sql
begin;
insert into public.d28_saved_programs (user_id, program_id)
  select u.id, 'p' || g from (select id from auth.users limit 1) u, generate_series(1, 100) g;
insert into public.d28_saved_programs (user_id, program_id) select id, 'p101' from auth.users limit 1;
rollback;
```

> 시험 SQL을 처음 짤 때 `select`에 `from`을 빠뜨려 `42703` 에러가 한 번 났다. DB가 아니라 시험 SQL의 실수였고, 고쳐서 T9를 통과했다.

---

## 4. 로그인하지 않은 사람이 인터넷 주소로 접근할 때

공개용 키(누구나 볼 수 있는 키)로 REST 주소(`/rest/v1/d28_saved_programs`)를 직접 불렀다.

| # | 시험 | 결과 | 판정 |
|---|---|---|---|
| A1 | 로그아웃 상태로 읽기 | `401` `42501 permission denied for table d28_saved_programs` | ✅ |
| A2 | 로그아웃 상태로 저장 | `401` `42501 permission denied` | ✅ |
| A3 | 로그아웃 상태로 삭제 | `401` `42501 permission denied` | ✅ |

> 응답에 "anon에게 권한을 주세요"라는 안내(hint)가 나오지만 따르지 않는다. 우리는 일부러 막아 둔 것이다.

---

## 5. 만든 뒤 보안 점검

만들기 전과 **똑같은 경고 5종**이고, `d28_saved_programs`에 대한 새 경고는 없다. ✅

---

## 6. 아직 못 한 것 (솔직한 기록)

| 아직 못 한 시험 | 왜 못 했나 | 어떻게 확인할 계획인가 |
|---|---|---|
| **로그인한 두 사용자의 격리**: A의 저장 목록이 B에게 안 보임 | 로그인한 사용자 역할로 바꿔 시험하는 SQL(`set role`)을 안전 훅이 막는다. 시험용 계정을 공유 로그인(`auth.users`)에 만들고 싶지도 않았다 | 로그인 화면을 만든 뒤, 실제 계정 2개로 PRD 완료기준("다른 계정으로 로그인하면 내가 저장한 제도는 보이지 않는다")을 확인한다. 또는 사용자가 "로그인한 사용자 역할로 바꾸기(`set local role authenticated`)만 허용"하도록 훅을 좁게 고치라고 승인하면 SQL로 먼저 시험한다 |
| 로그인한 사용자가 **남의 `user_id`로 저장** 시도 | 위와 같음 | 접근 규칙의 `with check (user_id = auth.uid())`가 정의로는 확인됐다(2번 시험 3). 동작은 위 방법으로 확인 |
| 로그인한 사용자가 저장 내용을 **수정** | 위와 같음 | `authenticated`의 수정 권한이 `false`임은 확인됐다(2번 시험 4) |

정의(규칙 문장, 권한)는 모두 확인했고, **로그인한 사용자로서의 동작**만 남았다.

---

## 7. 되돌리는 방법 (필요할 때만, 승인 받고 실행)

```sql
drop table public.d28_saved_programs;           -- 트리거와 규칙도 함께 지워진다
drop function public.d28_limit_saved_programs();
```

다른 서비스의 테이블에는 영향이 없다.

---

## 8. 앱과 Supabase 연결

| 한 일 | 내용 |
|---|---|
| 라이브러리 설치 | `@supabase/supabase-js`, `@supabase/ssr` (취약점 0건) |
| 브라우저용 연결 | `lib/supabase/client.ts` |
| 서버용 연결 | `lib/supabase/server.ts` (로그인 상태는 쿠키에서 읽는다. Cache Components 때문에 `<Suspense>` 안에서 불러야 한다) |
| 연결 확인 스크립트 | `npm run check:db` (`scripts/check-supabase.mjs`) |
| 빌드 / lint / 타입 검사 | 모두 통과 ✅ |
| 연결 확인 | 공개용 값을 직접 넘겨 시험: "✅ 연결 성공 … 로그인하지 않은 사람은 저장 목록을 읽을 수 없어요" ✅. 값이 없으면 "❌ .env.local에 … 없어요"라고 알려 준다 ✅ |

**사용자가 해야 할 일 (1번만):** `.env.local`에 아래 두 줄을 추가한다. 둘 다 누구나 볼 수 있는 공개용 값이다(비밀 키가 아니다). 키 파일은 안전 훅 때문에 Claude가 직접 열거나 고치지 않는다.

```
NEXT_PUBLIC_SUPABASE_URL=https://ztridskojrwvfudwokke.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_b3m8F41QkTHLWNItmF4fxg_sq1JNq19
```

추가한 뒤 터미널에서 `npm run check:db`를 실행해 "✅ 연결 성공"이 나오면 연결이 끝난 것이다.
Vercel에는 같은 이름의 환경변수가 이미 등록돼 있다(이전 연습판에서 등록).

**아직 안 한 것:** 로그인 갱신을 맡는 `proxy.ts`(로그인 기능을 만들 때 함께 만든다), 로그인·가입 화면.
