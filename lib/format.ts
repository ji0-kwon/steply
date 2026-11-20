// "정보를 불러온 날짜"처럼 날짜를 한국어로 보여 줄 때 쓴다(한국 시간 기준).
const fmt = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "long",
  day: "numeric",
});

export const formatKoDate = (iso: string) => fmt.format(new Date(iso));
