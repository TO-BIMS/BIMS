'use client';

import { Button } from '@repo/ui';

import { useSubmissionFileUrl } from '@/hooks/cohort-detail';
import { openFileInNewTab } from '@/lib/utils/file';

type SubmissionDownloadButtonProps = {
  assignmentId: string;
  studentId: string;
  studentName: string;
  onError: (message: string) => void;
};

export const SubmissionDownloadButton = ({
  assignmentId,
  studentId,
  studentName,
  onError,
}: SubmissionDownloadButtonProps) => {
  const { mutateAsync, isPending } = useSubmissionFileUrl(assignmentId, studentId);

  return (
    <Button
      variant="secondary"
      size="table"
      className="shrink-0"
      aria-label={`${studentName} 제출 파일 다운로드`}
      onClick={() => openFileInNewTab(mutateAsync, onError)}
      disabled={isPending}
    >
      다운로드
    </Button>
  );
};
