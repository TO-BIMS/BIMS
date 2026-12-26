'use client';

import { CheckboxInput } from '@repo/ui';

import { useUpdateSubmission } from '@/hooks/cohort-detail';
import type { AssignmentSubmissionRow } from '@/lib/schema/cohort-detail';

type SubmissionCheckboxProps = {
  cohortId: string;
  assignmentId: string;
  row: AssignmentSubmissionRow;
  onError: (message: string) => void;
};

/** 체크 모양은 서버가 성공을 알려 준 뒤에만 바뀐다 (19번) */
export const SubmissionCheckbox = ({
  cohortId,
  assignmentId,
  row,
  onError,
}: SubmissionCheckboxProps) => {
  const { mutate, isPending } = useUpdateSubmission(cohortId, assignmentId, row.studentId);

  return (
    <CheckboxInput
      aria-label={`${row.studentName} 제출`}
      checked={row.submitted}
      disabled={isPending}
      onChange={() => mutate(!row.submitted, { onError: (error) => onError(error.message) })}
    />
  );
};
