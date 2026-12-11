import { mockApiInstance } from '@/mocks/core';

import { deleteMockPostComments } from './delete-mock-post-comments';
import { POSTS_RESOURCE } from './resources';

/** SPEC: 10 명세는 soft 삭제지만 MockAPI에는 삭제 표시 필드가 없어 실제로 지운다 */
export const deleteMockPost = async (postId: string): Promise<void> => {
  await mockApiInstance.delete(`${POSTS_RESOURCE}/${encodeURIComponent(postId)}`);
  // 글은 이미 지워졌으므로 댓글 정리가 실패해도 삭제는 성공으로 본다
  await deleteMockPostComments(postId).catch(() => undefined);
};
