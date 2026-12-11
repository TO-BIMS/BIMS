import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';

/** DELETE /api/board/posts/[id] (10번) */
export const deletePost = async (postId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/board/posts/${postId}`);
  return response.data.data;
};
