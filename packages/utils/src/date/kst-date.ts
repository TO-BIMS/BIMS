const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 'YYYY-MM-DD'(KST 날짜) → 그날 KST 00:00의 UTC Date (00번 "날짜만 다루는 값의 저장") */
export const kstDateToUtc = (isoDate: string) => new Date(`${isoDate}T00:00:00+09:00`);

/** UTC Date → KST 날짜 'YYYY-MM-DD' */
export const utcToKstDate = (date: Date) =>
  new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);

/** datetime-local 값 'YYYY-MM-DDTHH:mm'(KST) → IsoDateTime(UTC) */
export const kstDateTimeToUtc = (kstDateTime: string) =>
  new Date(`${kstDateTime}:00+09:00`).toISOString();

/** IsoDateTime(UTC) → datetime-local 값 'YYYY-MM-DDTHH:mm'(KST) */
export const utcToKstDateTime = (isoDateTime: string) =>
  new Date(new Date(isoDateTime).getTime() + KST_OFFSET_MS).toISOString().slice(0, 16);
