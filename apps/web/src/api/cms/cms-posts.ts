import type { PageMeta } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { CmsPostCard, CmsPostDetail } from '@/lib/schema/cms';

type CmsPostType = CmsPostCard['type'];

/** GET /api/cms-posts?type=&page= (09번, PUBLISHED만, publishedAt 내림차순, 페이지당 8개) */
export const getCmsPosts = async (
  type: CmsPostType,
  page: number,
): Promise<{ data: CmsPostCard[]; page: PageMeta }> => {
  const response = await axiosInstance.get<{ data: CmsPostCard[]; page: PageMeta }>('/cms-posts', {
    params: { type, page },
  });
  return response.data;
};

/** GET /api/cms-posts/[id] (09번). DRAFT·HIDDEN이면 404 */
export const getCmsPost = async (postId: string): Promise<CmsPostDetail> => {
  const response = await axiosInstance.get<{ data: CmsPostDetail }>(`/cms-posts/${postId}`);
  return response.data.data;
};
