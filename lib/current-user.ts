// 로그인이 없는 동안 쓰는 가상 프로필. 이미 로그인된 상태로 시작한다.
// 나중에 진짜 로그인을 붙일 때는 이 파일만 바꾸면 된다. (사용자 정보는 항상 이 파일을 거쳐서 가져온다)
//
// key 는 DB(steply_saved 등)의 user_key 와 같아야 한다. DB 규칙도 이 값만 허용한다.
export const CURRENT_USER = {
  key: "steply-demo-minjun",
  nickname: "민준",
} as const;

export function getCurrentUser() {
  return CURRENT_USER;
}
