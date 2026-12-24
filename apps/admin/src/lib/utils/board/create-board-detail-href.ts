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
