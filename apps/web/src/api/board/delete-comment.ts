import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';

/** DELETE /api/board/comments/[id] (10번) */
export const deleteComment = async (commentId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/board/comments/${commentId}`);
  return response.data.data;
};
