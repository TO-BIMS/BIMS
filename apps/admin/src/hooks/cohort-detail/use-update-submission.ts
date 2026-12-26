import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateSubmission } from '@/api/cohort-detail';
import { cohortDetailKeys } from '@/lib/query/query-key';
import type { AssignmentSubmissionRow } from '@/lib/schema/cohort-detail';

import { useRefreshAssignments } from './use-refresh-assignments';

export const useUpdateSubmission = (cohortId: string, assignmentId: string, studentId: string) => {
  const queryClient = useQueryClient();
  const refresh = useRefreshAssignments(cohortId);
  const queryKey = cohortDetailKeys.submissions(assignmentId);

  return useMutation({
    mutationFn: (submitted: boolean) => updateSubmission(assignmentId, studentId, submitted),
    // 목록을 다시 받기 전에 체크가 옛 모양으로 보이지 않게 응답을 바로 넣는다
    onSuccess: (saved) =>
      queryClient.setQueryData<AssignmentSubmissionRow[]>(queryKey, (rows) =>
        rows?.map((row) => (row.studentId === studentId ? saved : row)),
      ),
    // 409(하차, 제출 파일)면 화면이 옛 상태라는 뜻이라 실패해도 다시 불러온다
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
      refresh();
    },
  });
};
