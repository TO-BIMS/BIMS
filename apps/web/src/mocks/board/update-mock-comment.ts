import type { BoardComment, CommentRequest } from '@/lib/schema/board';
import { mockApiInstance } from '@/mocks/core';

import { getMockViewerId } from './get-mock-viewer-id';
import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';
import { toBoardComment } from './to-board-comment';

/** PATCH /api/board/comments/[id] → BoardComment */
export const updateMockComment = async (
  commentId: string,
  request: CommentRequest,
): Promise<BoardComment> => {
  const payload: Pick<MockComment, 'content' | 'updatedAt'> = {
    content: request.content,
    updatedAt: new Date().toISOString(),
  };
  const { data } = await mockApiInstance.put<MockComment>(
    `${COMMENTS_RESOURCE}/${encodeURIComponent(commentId)}`,
    payload,
  );
  return toBoardComment(data, getMockViewerId());
};
