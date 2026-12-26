import { useMutation } from '@tanstack/react-query';

import { reportPost } from '@/api/board';
import type { BoardReportRequest } from '@/lib/schema/board';

// 신고해도 글은 그대로 보이고 신고 수도 화면에 없어(10번) 다시 불러올 쿼리가 없다
export const useReportPost = (postId: string) =>
  useMutation({
    mutationFn: (request: BoardReportRequest) => reportPost(postId, request),
  });
