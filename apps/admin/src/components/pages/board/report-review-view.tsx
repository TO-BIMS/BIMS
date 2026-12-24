'use client';

import { ErrorState } from '@/components/ui';
import { useReport } from '@/hooks/board';

import { ReportDetailCard } from './report-detail-card';
import { ReportedPost } from './reported-post';

// SPEC: 10 PM 결정(2026-12-24) 신고 검토는 모달이 아니라 페이지로 만들고, 처리한 뒤에도 그대로 둔다
export const ReportReviewView = ({ reportId }: { reportId: string }) => {
  const { data: report, isPending, isLoadingError, error, refetch } = useReport(reportId);

  if (isPending) return <p className="text-15 text-text-secondary">신고를 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-24">
      <ReportDetailCard report={report} />
      {report.targetState === 'DELETED' ? (
        <p className="rounded-[20px] border-1 border-border-default bg-bg-surface p-32 text-15 text-text-secondary">
          삭제된 글 또는 댓글입니다.
        </p>
      ) : (
        <ReportedPost postId={report.post.id} commentId={report.comment?.id} />
      )}
    </div>
  );
};
