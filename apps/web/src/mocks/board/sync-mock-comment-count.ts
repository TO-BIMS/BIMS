import { getMockComments } from './get-mock-comments';
import { updateMockPostCommentCount } from './update-mock-post-comment-count';

/**
 * 댓글 작성·삭제 뒤 글의 commentCount를 실제 보이는 댓글 수로 맞춘다.
 * ±1 대신 다시 세므로 값이 어긋나도 다음 작업 때 바로잡힌다. (MockAPI 단계 전용)
 */
export const syncMockCommentCount = async (postId: string) => {
  const comments = await getMockComments(postId);
  await updateMockPostCommentCount(postId, comments.length);
};
