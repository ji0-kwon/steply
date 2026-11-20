---
paths:
  - "db.md"
  - "lib/supabase/**"
  - "supabase/**"
  - "**/*.sql"
---

# 데이터베이스 (Supabase `classro-dev`)

기준 문서는 `db.md`. 이 DB는 **다른 서비스와 함께 쓴다.**

## 이름
- 새로 만드는 모든 이름(테이블, 함수, 트리거, 인덱스, 저장 공간, 예약 작업)은 **`d28_`로 시작**한다.
- **`steply_`는 쓰지 않는다.** 이전 연습판이 이미 `steply_programs`, `steply_saved`, `steply_push_subscriptions`, `steply_push_log`를 쓰고 있다.
- 만들기 **전에** 같은 이름이 이미 있는지 조회한다. 있으면 멈추고 사용자에게 묻는다. `if not exists`로 조용히 넘어가지 않는다.

## 건드리지 않는 것
- `cars`, `rentals`, `rooms`, `reservations`, `facecheck_*`, `waveit_*`, `bookshare_*`, `steply_*`의 테이블·함수·정책·데이터를 바꾸거나 지우지 않는다.
- `auth.users`와 Auth 설정(이메일 인증, 비밀번호 규칙, redirect URL)은 모든 서비스가 공유한다. 바꾸기 전에 사용자 승인을 받는다. (현재 "Confirm email"은 꺼져 있다.)

## 승인
- **승인 없이** 테이블 생성, 마이그레이션, 정책 변경, SQL 실행을 하지 않는다. `db.md`의 SQL 초안도 승인 전에는 실행하지 않는다.
- 읽기 전용 조회(테이블 목록, 보안 점검)는 괜찮다.

## DB가 막아야 하는 규칙 (`d28_saved_programs`)
화면이 아니라 **DB가** 지켜야 한다. 하나라도 빠지면 만들지 않는다.
1. 본인만 읽기·추가·삭제 (RLS)
2. 남의 `user_id`로 저장 불가 (`with check` + 기본값 `auth.uid()`)
3. 로그인하지 않은 사람(`anon`)은 권한 없음
4. 수정 불가 (추가·삭제만)
5. 같은 제도 중복 저장 불가 (`unique (user_id, program_id)`)
6. 빈 값 불가 (`not null`)
7. `program_id`는 영문·숫자·`-`·`_` 1~40자 (`check`)
8. 1인당 100개 상한 (트리거)
9. 계정이 지워지면 함께 삭제 (`on delete cascade`)

## 저장하지 않는 것
제도 내용(API에서 읽음), 나이·하고 싶은 것 선택, 경험담, 허용 목록, 이름·학교·전화번호·자퇴 사유 열.

## 마친 뒤
테이블을 만든 다음에는 Supabase 보안 점검(advisors)에서 RLS 경고가 없는지 확인하고, `db.md`의 "확인할 것" 문장으로 거절되는지 직접 시험한다.
