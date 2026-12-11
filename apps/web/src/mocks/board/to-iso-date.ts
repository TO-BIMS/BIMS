/**
 * MockAPI 날짜 값을 ISO 문자열로 맞춘다.
 * faker 값은 유닉스 초(숫자), 앱에서 쓴 값은 ISO 문자열이라 둘 다 받는다. 읽을 수 없으면 ''.
 */
export const toIsoDate = (value: string | number | null | undefined) => {
  if (value === null || value === undefined || value === '') return '';

  if (typeof value === 'number' || /^\d+$/.test(value)) {
    const num = Number(value);
    // 1e12 미만이면 초 단위로 본다 (밀리초 단위 현재 시각은 1e12 이상)
    const ms = num < 1e12 ? num * 1000 : num;
    return new Date(ms).toISOString();
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
};
