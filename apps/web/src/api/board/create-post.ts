import { axiosInstance } from '@/api/core';
import type { CreatePostRequest, PostIdResponse } from '@/lib/schema/board';

/** POST /api/board/posts (10번) → 201 { id } */
export const createPost = async (request: CreatePostRequest): Promise<PostIdResponse> => {
  const response = await axiosInstance.post<{ data: PostIdResponse }>('/board/posts', request);
  return response.data.data;
};
