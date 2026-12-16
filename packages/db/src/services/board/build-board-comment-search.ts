import { findAuthorIdsByNickname, toSearchPattern } from './build-board-post-search';

/** 관리자 댓글 목록 검색 조건 (10번 `AdminCommentListQuery.q`). 댓글 내용 또는 작성자 닉네임 부분 일치 */
export const buildBoardCommentSearch = async (q: string | undefined) => {
  if (!q) return {};
  const pattern = toSearchPattern(q);
  return {
    $or: [{ content: pattern }, { authorId: { $in: await findAuthorIdsByNickname(pattern) } }],
  };
};
