/** 지금 주소의 조건을 유지한 채 하나만 바꾼 게시판 관리 주소. 값이 비면 그 조건을 지운다 */
export const createBoardHref = (current: URLSearchParams, name: string, value: string) => {
  const params = new URLSearchParams(current);
  // 조건이 바뀌면 1쪽부터 본다
  params.delete('page');
  if (value) params.set(name, value);
  else params.delete(name);
  return `/cms/board?${params}`;
};
