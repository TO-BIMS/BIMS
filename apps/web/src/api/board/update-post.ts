import { axiosInstance } from '@/api/core';
import type { PostIdResponse, UpdatePostRequest } from '@/lib/schema/board';

/** PATCH /api/board/posts/[id] (10번). 전체 교체 */
export const updatePost = async (
  postId: string,
  request: UpdatePostRequest,
): Promise<PostIdResponse> => {
  const response = await axiosInstance.patch<{ data: PostIdResponse }>(
    `/board/posts/${postId}`,
    request,
  );
  return response.data.data;
};
