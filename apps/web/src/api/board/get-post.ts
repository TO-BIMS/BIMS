import { axiosInstance } from '@/api/core';
import type { PostDetail } from '@/lib/schema/board';

/** GET /api/board/posts/[id] (10번). 숨김·삭제면 404 */
export const getPost = async (postId: string): Promise<PostDetail> => {
  const response = await axiosInstance.get<{ data: PostDetail }>(`/board/posts/${postId}`);
  return response.data.data;
};
