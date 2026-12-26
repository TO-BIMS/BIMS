/**
 * 주소의 q 값(searchParams) → API에 보낼 검색어. 없으면 ''.
 * ?q=a&q=b처럼 여러 개면 첫 값을 쓴다(useSearchParams.get과 같은 동작)
 */
export const normalizeSearchQuery = (q: string | string[] | undefined) =>
  ((Array.isArray(q) ? q[0] : q) ?? '')
    .trim()
    // 주소에 직접 넣은 51자 이상 검색어는 API가 400을 주므로 00번 상한(50자)까지만 쓴다
    .slice(0, 50)
    // 자른 끝에 이모지 반쪽이 남으면 요청 주소를 만들지 못하므로 지운다
    .replace(/[\uD800-\uDBFF]$/, '');
