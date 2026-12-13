import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { BoardComment, CommentRequest } from '@/lib/schema/board';

/** GET /api/board/posts/[id]/comments (10번). 숨김·삭제 제외, 작성순 */
export const getComments = async (postId: string): Promise<BoardComment[]> => {
  const response = await axiosInstance.get<{ data: BoardComment[] }>(
    `/board/posts/${postId}/comments`,
  );
  return response.data.data;
};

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

/** DELETE /api/board/comments/[id] (10번) */
export const deleteComment = async (commentId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/board/comments/${commentId}`);
  return response.data.data;
};
