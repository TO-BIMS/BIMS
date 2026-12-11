import { axiosInstance } from '@/api/core';
import type { BoardComment, CommentRequest } from '@/lib/schema/board';

/** POST /api/board/posts/[id]/comments (10번) → 201 BoardComment */
export const createComment = async (
  postId: string,
  request: CommentRequest,
): Promise<BoardComment> => {
  const response = await axiosInstance.post<{ data: BoardComment }>(
    `/board/posts/${postId}/comments`,
    request,
  );
  return response.data.data;
};
