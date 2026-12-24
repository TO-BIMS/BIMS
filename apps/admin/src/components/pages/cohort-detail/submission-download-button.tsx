'use client';

import { Button } from '@repo/ui';

import { useSubmissionFileUrl } from '@/hooks/cohort-detail';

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

  const download = async () => {
    // 주소를 받은 뒤에 열면 팝업 차단에 걸려서, 누른 순간 빈 탭을 먼저 연다
    const tab = window.open('', '_blank');
    if (!tab) {
      onError('새 탭을 열 수 없습니다. 브라우저의 팝업 차단을 확인해 주세요.');
      return;
    }
    tab.opener = null;
    try {
      const { url } = await mutateAsync();
      tab.location.href = url;
    } catch (error) {
      tab.close();
      onError((error as Error).message);
    }
  };

  return (
    <Button
      variant="secondary"
      size="table"
      className="shrink-0"
      aria-label={`${studentName} 제출 파일 다운로드`}
      onClick={download}
      disabled={isPending}
    >
      다운로드
    </Button>
  );
};
