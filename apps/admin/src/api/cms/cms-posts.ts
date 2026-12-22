import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type {
  AdminCmsPostDetail,
  AdminCmsPostListQuery,
  AdminCmsPostPage,
  CreateCmsPostRequest,
  UpdateCmsPostRequest,
} from '@/lib/schema/cms';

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

export const getCmsPost = async (postId: string): Promise<AdminCmsPostDetail> => {
  const response = await axiosInstance.get<{ data: AdminCmsPostDetail }>(`/cms-posts/${postId}`);
  return response.data.data;
};

export const createCmsPost = async (request: CreateCmsPostRequest): Promise<AdminCmsPostDetail> => {
  const response = await axiosInstance.post<{ data: AdminCmsPostDetail }>('/cms-posts', request);
  return response.data.data;
};

export const updateCmsPost = async (
  postId: string,
  request: UpdateCmsPostRequest,
): Promise<AdminCmsPostDetail> => {
  const response = await axiosInstance.patch<{ data: AdminCmsPostDetail }>(
    `/cms-posts/${postId}`,
    request,
  );
  return response.data.data;
};

export const publishCmsPost = async (postId: string): Promise<AdminCmsPostDetail> => {
  const response = await axiosInstance.post<{ data: AdminCmsPostDetail }>(
    `/cms-posts/${postId}/publish`,
  );
  return response.data.data;
};

export const hideCmsPost = async (postId: string): Promise<AdminCmsPostDetail> => {
  const response = await axiosInstance.post<{ data: AdminCmsPostDetail }>(
    `/cms-posts/${postId}/hide`,
  );
  return response.data.data;
};
