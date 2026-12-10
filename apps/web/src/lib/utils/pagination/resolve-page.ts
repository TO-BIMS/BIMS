/**
 * URL의 page 값을 실제 쪽 번호로 바꾼다.
 * 숫자가 아님·0·음수·소수·마지막 쪽 초과는 모두 1쪽.
 */
export const resolvePage = (rawPage: string | null, totalPages: number) => {
  if (rawPage === null) return 1;
  const page = Number(rawPage);
  if (!Number.isInteger(page) || page < 1 || page > Math.max(totalPages, 1)) return 1;
  return page;
};
