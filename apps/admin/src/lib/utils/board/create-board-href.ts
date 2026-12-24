/** 지금 주소의 조건을 유지한 채 하나만 바꾼 게시판 관리 주소. 값이 비면 그 조건을 지운다 */
export const createBoardHref = (current: URLSearchParams, name: string, value: string) => {
  const params = new URLSearchParams(current);
  // 조건이 바뀌면 1쪽부터 본다
  params.delete('page');
  if (value) params.set(name, value);
  else params.delete(name);
  return `/cms/board?${params}`;
};

/** 상세 페이지 주소. "목록으로"가 보던 조건으로 돌아가게 지금 목록의 조건을 list에 담는다 (10번) */
export const createBoardDetailHref = (
  current: URLSearchParams,
  postId: string,
  commentId?: string,
) => {
  const params = new URLSearchParams();
  if (commentId) params.set('commentId', commentId);
  params.set('list', current.toString());
  return `/cms/board/detail/${postId}?${params}`;
};

/** 신고 검토 페이지 주소. list는 상세 페이지와 같다 (10번) */
export const createBoardReportHref = (current: URLSearchParams, reportId: string) =>
  `/cms/board/reports/${reportId}?${new URLSearchParams({ list: current.toString() })}`;
