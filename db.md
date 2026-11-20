# Steply 데이터베이스

`PRD.md`와 `screens.md` 기준. Supabase(Postgres)를 쓴다.
**이 문서는 계획이다. 테이블 생성(마이그레이션)은 실행 전에 사용자 승인을 받는다.**
**상태: 2026-11-20 `classro-dev`에 적용 완료.** 만든 과정, 시험 SQL과 결과는 `docs/db-setup-log.md`에 있다.

## 공유 프로젝트 주의 (classro-dev)

이 서비스는 Supabase 프로젝트 **`classro-dev`**(`ztridskojrwvfudwokke`)를 다른 서비스와 **함께 쓴다.** 2026-11-20에 확인한 기존 테이블: `cars`, `rentals`, `rooms`, `reservations`, `facecheck_photos`, `waveit_*`, `bookshare_*`, 그리고 이전 연습판 Steply가 만든 **`steply_programs`, `steply_saved`, `steply_push_subscriptions`, `steply_push_log`**.

- **이름 규칙:** 이번 Steply가 새로 만드는 모든 DB 이름(테이블, 함수, 트리거, 인덱스, 저장 공간, 예약 작업)은 **`d28_` 접두사**로 시작한다. 이전 연습판이 이미 `steply_` 접두사를 쓰고 있어서 **`steply_`는 쓰지 않는다.** (접두사는 설계자의 판단이다.)
- **만들기 전 확인:** SQL을 실행하기 전에 같은 이름이 이미 있는지 조회한다. 있으면 멈추고 사용자에게 묻는다. `create ... if not exists`로 조용히 넘어가지 않는다.
- **기존 것은 건드리지 않는다:** 다른 서비스(이전 `steply_*` 포함)의 테이블, 함수, 정책, 데이터를 바꾸거나 지우지 않는다.
- **로그인 계정(`auth.users`)은 모든 서비스가 함께 쓴다.** 다른 서비스에 가입한 이메일로 Steply에도 로그인할 수 있다. 우리 테이블의 보호는 계정이 아니라 `user_id` 규칙(RLS)이 한다.
- **로그인 설정은 프로젝트 전체에 적용된다.** 이메일 인증, 비밀번호 규칙, 이동 주소(redirect URL) 같은 Auth 설정을 Steply 때문에 바꾸면 다른 서비스에도 영향이 간다. 바꾸기 전에 사용자에게 알리고 승인받는다. (PRD는 이메일 인증을 쓰지 않는 것으로 정했다. **2026-11-20 사용자가 확인: `classro-dev`의 "Confirm email"은 이미 꺼져 있다.** 그래서 바꿀 설정이 없다.)

## 원칙

- 꼭 필요한 것만 저장한다. 제도 내용은 복지로 API에서 읽어 오므로 DB에 복사하지 않는다.
- 나이와 하고 싶은 것 선택, 경험담, 허용 목록은 DB에 두지 않는다. (주소의 값 또는 코드 안 파일)
- 이름, 학교, 전화번호, 자퇴 사유 칸은 만들지 않는다.

## 저장하는 것 한눈에

| 저장 대상 | 어디에 | 이유 |
|---|---|---|
| 이메일, 비밀번호(암호화됨) | Supabase 로그인 기능이 관리하는 `auth.users` | 가입·로그인. 우리가 직접 만들지 않는다 |
| 저장한 제도 | `public.d28_saved_programs` (새로 만든다) | "내 목록" 화면 |
| 제도 이름·설명·신청방법 | 저장하지 않음 | 복지로 API에서 읽어 오고 서버에서 하루 캐시 |
| 나이·하고 싶은 것 선택 | 저장하지 않음 | 주소의 쿼리로만 전달 |
| 경험담, 허용 목록 | 저장하지 않음 | 코드 안 파일 |

## 테이블: `public.d28_saved_programs`

| 열 | 형식 | 설명 |
|---|---|---|
| `id` | uuid, 기본키 | 자동 생성 |
| `user_id` | uuid, `auth.users(id)` 참조, 필수 | 저장한 사람. 계정이 지워지면 함께 지워진다 |
| `program_id` | text, 필수 | 복지로 서비스 ID(`servId`) |
| `created_at` | timestamptz, 기본값 현재 시각 | 저장한 시각. "내 목록" 정렬(최근 저장 순)에 쓴다 |

- `(user_id, program_id)`는 유일해야 한다. 같은 제도를 두 번 저장할 수 없다.
- `program_id`는 허용 목록 ID여야 한다는 검사를 DB에서 하지 않는다. 앱에서 확인한다(허용 목록이 코드 안에 있어서).

## 접근 규칙 (행 수준 보안, RLS)

RLS를 켠다. 규칙은 모두 "내 행만"이다.

| 동작 | 누가 | 조건 |
|---|---|---|
| 읽기 | 로그인한 사용자 | `user_id`가 내 계정과 같을 때 |
| 저장(추가) | 로그인한 사용자 | 넣는 행의 `user_id`가 내 계정과 같을 때 |
| 저장 해제(삭제) | 로그인한 사용자 | `user_id`가 내 계정과 같을 때 |
| 수정 | 아무도 | 규칙을 만들지 않는다(저장은 추가·삭제만 있다) |
| 로그인하지 않은 사람 | 접근 불가 | 모든 동작 막힘 |

## DB가 막는 규칙

화면(버튼 숨기기, 입력 검사)은 **예의 바른 사용자만 막는다.** 브라우저 개발자 도구나 직접 보낸 요청으로는 화면을 거치지 않고 DB에 닿을 수 있다. 그래서 "이것만은 절대 안 된다"는 규칙은 화면이 아니라 DB가 지켜야 한다.

| # | 규칙 | DB가 막는 방법 | 화면만으로 부족한 이유 |
|---|---|---|---|
| 1 | 저장 목록은 **본인만** 읽고 추가하고 지울 수 있다 | RLS 규칙 3개 (`user_id`가 내 계정일 때만) | 화면에서 남의 목록을 안 보여 줘도, 직접 요청하면 남의 저장 목록(학교 밖 청소년이라는 민감한 정보)을 읽을 수 있다 |
| 2 | **남의 이름으로** 저장할 수 없다 | 추가 규칙의 `with check`, 그리고 `user_id` 기본값을 내 계정으로 | 요청에 다른 사람의 `user_id`를 적어 보낼 수 있다 |
| 3 | 로그인하지 않은 사람은 **아무것도** 못 한다 | `anon` 역할의 권한을 모두 회수 | 화면은 `/saved`를 막아도 DB 주소는 열려 있다 |
| 4 | 저장 내용을 **수정할 수 없다** (추가와 삭제만) | 수정 규칙을 만들지 않고, 수정 권한도 회수 | 저장 시각을 바꾸거나 `program_id`를 바꿔 끼울 수 있다 |
| 5 | 같은 제도를 **두 번 저장할 수 없다** | `unique (user_id, program_id)` | 저장 버튼을 빠르게 두 번 누르거나 두 탭에서 누르면 화면 검사를 통과해 중복이 생긴다 |
| 6 | `user_id`, `program_id`, `created_at`은 **비어 있을 수 없다** | `not null` | 빈 값이 들어가면 "내 목록"에서 제도를 못 찾아 화면이 깨진다 |
| 7 | `program_id`는 **서비스 ID 모양**(영문·숫자·`-`·`_`, 1~40자)이어야 한다 | `check` 제약 | 긴 글이나 이상한 문자를 넣어 저장 공간을 채우거나 다른 용도로 쓸 수 있다 |
| 8 | 한 사람이 저장할 수 있는 제도는 **최대 100개** | 추가 전에 개수를 세는 트리거 | 자동화된 요청으로 한 계정이 행을 무한히 쌓을 수 있다 |
| 9 | 계정이 지워지면 그 사람의 저장 목록도 **함께 지워진다** | `on delete cascade` | 주인 없는 데이터가 남는다 |

### 이 규칙들이 왜 들어가야 하나

- **사용자가 학교 밖 청소년이다.** 저장 목록 자체가 "이 사람은 이런 제도에 관심이 있다"는 민감한 정보다. 남이 읽을 수 있으면 안 된다. 1~4번은 이를 지키는 규칙이라 한 번만 뚫려도 피해가 크다.
- **화면 검사는 우회할 수 있다.** 화면에서 막은 것은 "친절한 안내"일 뿐 보안이 아니다. DB가 마지막 문이다.
- **실수도 막아 준다.** 5~6번은 악의가 없어도 생기는 문제(두 번 누름, 빈 값)를 DB가 막아서, 화면 코드에 버그가 있어도 데이터는 깨끗하게 유지된다.
- **나중에 화면이 바뀌어도 안전하다.** 새 화면이나 새 기능을 추가하다 검사를 빠뜨려도 DB 규칙은 그대로 지켜 준다.

### 이 문서에 처음부터 있던 것과 새로 더한 것

| 규칙 | 상태 |
|---|---|
| 1 (본인만), 5 (중복 방지), 6 (비어 있을 수 없음), 9 (함께 삭제) | 이미 있었지만 "DB가 막는 규칙"으로 묶여 있지 않았다 |
| 2 (남의 이름으로 저장), 3 (로그아웃 사용자 차단), 4 (수정 차단) | 규칙의 취지만 있었고 권한 회수와 기본값은 빠져 있었다. 이번에 더했다 |
| 7 (`program_id` 모양), 8 (개수 상한) | 없었다. 이번에 새로 더했다 |

### 설계자의 판단 (확인 필요)

- `program_id`의 모양(영문·숫자·`-`·`_`, 40자 이하)은 API 샘플 ID(`WLF00001138`)를 보고 정한 것이다. 시험 호출에서 실제 ID를 보고 맞는지 확인한다.
- 저장 상한 100개는 임의로 정한 값이다. 허용 목록에 있는 제도 수보다 넉넉하게 잡았다.

## 화면별로 DB를 쓰는 곳

| 화면 | DB 사용 |
|---|---|
| `/` 첫 화면 | 없음 |
| `/programs` 목록 | 로그인 상태면 내가 저장한 `program_id`를 읽어 카드의 저장 버튼 상태(저장됨/저장)를 표시. 로그아웃이면 없음 |
| `/programs/[id]` 상세 | 위와 같다. "저장" 누르면 행 추가, "저장됨" 누르면 행 삭제 |
| `/signup`, `/login` | 로그인 기능(`auth.users`)만 쓴다 |
| `/saved` 내 목록 | 내 `d28_saved_programs`를 최근 저장 순으로 읽는다. 제도 내용은 `program_id`로 API(캐시)에서 가져온다. "저장 해제"는 행 삭제 |

## 만들 SQL 초안 (승인 전 실행하지 않음)

```sql
create table public.d28_saved_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  program_id text not null
    check (program_id ~ '^[A-Za-z0-9_-]{1,40}$'),
  created_at timestamptz not null default now(),
  unique (user_id, program_id)
);

alter table public.d28_saved_programs enable row level security;

-- 로그인하지 않은 사람은 아무 권한도 없고, 로그인한 사람은 읽기·추가·삭제만 가능
revoke all on public.d28_saved_programs from anon, authenticated;
grant select, insert, delete on public.d28_saved_programs to authenticated;

create policy "내 저장 목록 읽기"
  on public.d28_saved_programs for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "내 저장 목록에 추가"
  on public.d28_saved_programs for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "내 저장 목록에서 삭제"
  on public.d28_saved_programs for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- 한 사람이 최대 100개까지만 저장
create function public.d28_limit_saved_programs()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select count(*) from public.d28_saved_programs
      where user_id = new.user_id) >= 100 then
    raise exception 'd28_saved_programs limit reached';
  end if;
  return new;
end;
$$;

create trigger d28_saved_programs_limit
  before insert on public.d28_saved_programs
  for each row execute function public.d28_limit_saved_programs();
```

## 확인할 것 (눈으로 확인하는 문장)

- `d28_saved_programs`에 `user_id`, `program_id`, `created_at` 외에 이름·학교·전화번호·사유 열이 없다.
- 계정 A로 저장한 제도가 계정 B의 "내 목록"에 보이지 않는다.
- 같은 제도의 저장 버튼을 두 번 눌러도 "내 목록"에 한 번만 보인다.
- 로그아웃 상태에서 `/saved`에 들어가면 `/login`으로 이동한다.
- Supabase의 보안 점검(advisors)에서 `d28_saved_programs`의 RLS 경고가 없다.
- 화면을 거치지 않고 다른 사람의 `user_id`로 저장을 시도하면 DB가 거절한다.
- 로그인하지 않은 상태로 `d28_saved_programs`를 직접 읽으려 하면 DB가 거절한다.
- `program_id`에 빈 값이나 41자 이상, 특수문자를 넣으면 DB가 거절한다.
- 같은 계정으로 101번째 제도를 저장하려 하면 DB가 거절한다.
- 저장된 행의 `program_id`나 `created_at`을 바꾸려 하면 DB가 거절한다.

## 추후 진행 (이번에 만들지 않음)

- 계정 삭제 화면 (계정 삭제 시 저장 목록은 `on delete cascade`로 함께 지워진다)
- 고민 올리기·댓글 테이블과 신고·운영 체계
- API 결과를 DB에 복사해 두는 캐시 테이블
- 제도 상태(신청 마감 등) 알림용 열
