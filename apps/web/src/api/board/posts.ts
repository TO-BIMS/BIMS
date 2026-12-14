import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type {
  CreatePostRequest,
  PostDetail,
  PostIdResponse,
  PostPage,
  UpdatePostRequest,
} from '@/lib/schema/board';

/** GET /api/board/posts?page=&q= (10번, 페이지당 10개, 최신순. q는 제목·작성자 닉네임 검색) */
export const getPosts = async (page: number, q?: string): Promise<PostPage> => {
  const response = await axiosInstance.get<PostPage>('/board/posts', { params: { page, q } });
  return response.data;
};

/** GET /api/board/posts/[id] (10번). 숨김·삭제면 404 */
export const getPost = async (postId: string): Promise<PostDetail> => {
  const response = await axiosInstance.get<{ data: PostDetail }>(`/board/posts/${postId}`);
  return response.data.data;
};

/** POST /api/board/posts (10번) → 201 { id } */
export const createPost = async (request: CreatePostRequest): Promise<PostIdResponse> => {
  const response = await axiosInstance.post<{ data: PostIdResponse }>('/board/posts', request);
  return response.data.data;
};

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

/** DELETE /api/board/posts/[id] (10번) */
export const deletePost = async (postId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/board/posts/${postId}`);
  return response.data.data;
};
