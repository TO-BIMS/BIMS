'use client';

import { ErrorState } from '@/components/ui';
import { usePendingBlock } from '@/hooks/dashboard';

import { BlockLoading } from './block-loading';
import { DashboardCard } from './dashboard-card';
import { PendingItem } from './pending-item';

export const PendingBlock = () => {
  const { data, isPending, isError, error, refetch } = usePendingBlock();

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

    return (
      <ul>
        <PendingItem
          label="미확인 출결"
          detail={`어제 ${data.unconfirmed.yesterday} · 오늘 ${data.unconfirmed.today}`}
          count={data.unconfirmed.total}
          countClassName="text-status-error-fg"
        />
        {/* manager는 신청을 볼 수 없어 submitted·reviewing이 null이다 */}
        {data.submitted !== null && (
          <PendingItem
            label="신청 접수"
            detail={data.submitted.cohortNames.join(', ')}
            count={data.submitted.total}
            countClassName="text-status-info-fg"
          />
        )}
        {data.reviewing !== null && (
          <PendingItem
            label="검토 대기"
            detail={`포트폴리오 있음 ${data.reviewing.withPortfolio}건`}
            count={data.reviewing.total}
            countClassName="text-status-caution-fg"
          />
        )}
        <PendingItem
          label="미처리 문의"
          detail={`24시간 지난 문의 ${data.inquiries.over24h}건`}
          count={data.inquiries.total}
        />
        <PendingItem
          label="게시판 신고"
          detail={`글 ${data.reports.posts} · 댓글 ${data.reports.comments}`}
          count={data.reports.total}
          href="/board?tab=reports"
        />
      </ul>
    );
  };

  return <DashboardCard title="처리 대기">{renderContent()}</DashboardCard>;
};
