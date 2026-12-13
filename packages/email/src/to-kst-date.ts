// 'sv-SE' 로캘은 날짜를 'YYYY-MM-DD' 모양으로 낸다
export const toKstDate = (date: Date): string =>
  date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
