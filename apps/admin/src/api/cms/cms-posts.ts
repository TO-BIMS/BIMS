import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { AdminCmsPostListQuery, AdminCmsPostPage } from '@/lib/schema/cms';

/** GET /api/cms-posts?type=&status=&q=&page= (09번, 수정일 내림차순) */
export const getCmsPosts = async (query: AdminCmsPostListQuery): Promise<AdminCmsPostPage> => {
  const response = await axiosInstance.get<AdminCmsPostPage>('/cms-posts', {
    params: query,
  });
  return response.data;
};

/** DELETE /api/cms-posts/[id] (09번) */
export const deleteCmsPost = async (postId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/cms-posts/${postId}`);
  return response.data.data;
};
