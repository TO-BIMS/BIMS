import { axiosInstance } from '@/api/core';
import type { BoardComment } from '@/lib/schema/board';

/** GET /api/board/posts/[id]/comments (10번). 숨김·삭제 제외, 작성순 */
export const getComments = async (postId: string): Promise<BoardComment[]> => {
  const response = await axiosInstance.get<{ data: BoardComment[] }>(
    `/board/posts/${postId}/comments`,
  );
  return response.data.data;
};
