import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { BoardReportRequest } from '@/lib/schema/board';

/** POST /api/board/posts/[id]/reports (10번 "신고") → 201 Ok */
export const reportPost = async (postId: string, request: BoardReportRequest): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(
    `/board/posts/${postId}/reports`,
    request,
  );
  return response.data.data;
};

/** POST /api/board/comments/[id]/reports (10번 "신고") → 201 Ok */
export const reportComment = async (
  commentId: string,
  request: BoardReportRequest,
): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(
    `/board/comments/${commentId}/reports`,
    request,
  );
  return response.data.data;
};
