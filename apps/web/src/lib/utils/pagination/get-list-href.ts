/**
 * 검색어를 유지하는 목록 주소. 빈 검색어와 1쪽은 주소에 넣지 않는다
 * (화면설계서 "사용자 목록 검색": 검색하면 1쪽, 주소는 `?q=검색어`)
 */
export const getListHref = (path: string, q: string, page = 1) => {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (page > 1) params.set('page', String(page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
};
