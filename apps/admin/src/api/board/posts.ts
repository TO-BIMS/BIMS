import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { AdminPostListQuery, AdminPostPage } from '@/lib/schema/board';

/** GET /api/board/posts?visibility=&q=&page= (10번 admin, 최신순) */
export const getPosts = async (query: AdminPostListQuery): Promise<AdminPostPage> => {
  const response = await axiosInstance.get<AdminPostPage>('/board/posts', {
    params: query,
  });
  return response.data;
};

/** POST /api/board/posts/[id]/hide (10번 admin) */
export const hidePost = async (postId: string): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(`/board/posts/${postId}/hide`);
  return response.data.data;
};

/** POST /api/board/posts/[id]/unhide (10번 admin) */
export const unhidePost = async (postId: string): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(`/board/posts/${postId}/unhide`);
  return response.data.data;
};

/** DELETE /api/board/posts/[id] (10번 admin) */
export const deletePost = async (postId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/board/posts/${postId}`);
  return response.data.data;
};
