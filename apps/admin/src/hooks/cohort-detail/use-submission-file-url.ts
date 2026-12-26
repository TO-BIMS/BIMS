import { useMutation } from '@tanstack/react-query';

import { getSubmissionFileUrl } from '@/api/cohort-detail';

/** 주소가 5분만 유효해서 캐시하지 않고 누를 때마다 받는다 */
export const useSubmissionFileUrl = (assignmentId: string, studentId: string) =>
  useMutation({ mutationFn: () => getSubmissionFileUrl(assignmentId, studentId) });
