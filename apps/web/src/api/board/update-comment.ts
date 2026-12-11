import { axiosInstance } from '@/api/core';
import type { BoardComment, CommentRequest } from '@/lib/schema/board';

/** PATCH /api/board/comments/[id] (10번) */
export const updateComment = async (
  commentId: string,
  request: CommentRequest,
): Promise<BoardComment> => {
  const response = await axiosInstance.patch<{ data: BoardComment }>(
    `/board/comments/${commentId}`,
    request,
  );
  return response.data.data;
};
