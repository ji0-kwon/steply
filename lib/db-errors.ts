// DB 가 거절한 이유를 쉬운 말(PRD R8 말투)로 바꿔 주는 도구.
type DbError = { code?: string; message?: string } | null | undefined;

export function describeDbError(error: DbError): string {
  switch (error?.code) {
    case "23505":
      return "이미 저장되어 있어요.";
    case "23503":
      return "이 지원을 찾을 수 없어요. 목록을 새로 불러와 볼래요?";
    case "42501":
      return "지금은 저장할 수 없어요. 잠시 뒤에 다시 해 봐요.";
    default:
      return "저장하지 못했어요. 잠시 뒤에 다시 해 봐요.";
  }
}
