import { mockApiInstance } from '@/api/core';
import type { BoardComment, CommentRequest } from '@/lib/schema/board';
import { COMMENTS_RESOURCE, getMockViewerId, toBoardComment } from '@/mocks/board';
import type { MockComment } from '@/mocks/board';

/** PATCH /api/board/comments/[id] → BoardComment */
export const updateComment = async (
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
