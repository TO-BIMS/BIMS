import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { AdminCommentListQuery, AdminCommentPage } from '@/lib/schema/board';

/** GET /api/board/comments?visibility=&q=&page= (10번 admin "댓글" 탭, 최신순) */
export const getComments = async (query: AdminCommentListQuery): Promise<AdminCommentPage> => {
  const response = await axiosInstance.get<AdminCommentPage>('/board/comments', {
    params: query,
  });
  return response.data;
};

/** POST /api/board/comments/[id]/hide (10번 admin) */
export const hideComment = async (commentId: string): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(`/board/comments/${commentId}/hide`);
  return response.data.data;
};

/** POST /api/board/comments/[id]/unhide (10번 admin) */
export const unhideComment = async (commentId: string): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(`/board/comments/${commentId}/unhide`);
  return response.data.data;
};

/** DELETE /api/board/comments/[id] (10번 admin) */
export const deleteComment = async (commentId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/board/comments/${commentId}`);
  return response.data.data;
};
