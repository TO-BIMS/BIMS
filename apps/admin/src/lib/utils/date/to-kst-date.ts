const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** ISO 시각을 KST 날짜 'YYYY-MM-DD'로 바꾼다 */
export const toKstDate = (iso: string) =>
  new Date(Date.parse(iso) + KST_OFFSET_MS).toISOString().slice(0, 10);
