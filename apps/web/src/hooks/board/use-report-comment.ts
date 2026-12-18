import { useMutation } from '@tanstack/react-query';

import { reportComment } from '@/api/board';
import type { BoardReportRequest } from '@/lib/schema/board';

// 신고해도 댓글은 그대로 보이고 신고 수도 화면에 없어(10번) 다시 불러올 쿼리가 없다
export const useReportComment = () =>
  useMutation({
    mutationFn: ({ commentId, request }: { commentId: string; request: BoardReportRequest }) =>
      reportComment(commentId, request),
  });
