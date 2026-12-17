/** 주소의 page 값(searchParams) → 그대로의 문자열, 없으면 null. 여러 개면 첫 값(useSearchParams.get과 같은 동작) */
export const getRawPage = (page: string | string[] | undefined) =>
  (Array.isArray(page) ? page[0] : page) ?? null;
