@AGENTS.md

# Steply 작업 규칙

1. 코드를 쓰기 전에 node_modules/next/dist/docs/ 의 문서를 먼저 읽는다.
   (이 Next.js는 내가 아는 것과 다를 수 있다)
2. 쉬운 한국어로 말하고, 전문 용어에는 한 줄 풀이를 붙인다.
3. 파일을 만들거나 고치기 전에 "어떤 파일을 왜"를 먼저 말한다.
4. PRD.md에 없는 기능은 만들지 말고 먼저 묻는다.
5. 기본은 서버 컴포넌트. 클릭·입력·바뀌는 화면만 "use client".
6. 비밀값은 .env.local에만 둔다. 클라이언트에는 공개 키(publishable)만 쓴다.
   process.env.NEXT_PUBLIC_이름 은 글자 그대로 적는다.
7. 파일 삭제와 git push --force는 하지 않는다.
8. 로그인은 없다. 현재 사용자는 lib/current-user.ts 의 가상 프로필 하나뿐이고,
   나중에 진짜 로그인으로 바꿀 수 있게 사용자 정보는 이 파일을 통해서만 가져온다.
9. Supabase classro-dev는 다른 수업 표(cars, rentals, rooms, reservations)와 같이 쓴다.
   Steply 표는 모두 steply_ 로 시작하고, 기존 표는 읽지도 고치지도 않는다.
10. 청소년(미성년자) 서비스다. 실명·연락처·주소 같은 개인정보는 PRD에 없으면 받지 않는다.
11. DB 적용, push, 배포, 공개 설정은 매번 따로 승인받는다.
