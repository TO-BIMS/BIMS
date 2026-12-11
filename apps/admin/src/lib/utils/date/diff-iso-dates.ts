const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' 두 날짜의 차이(일). to가 from보다 이르면 음수 */
export const diffIsoDates = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
