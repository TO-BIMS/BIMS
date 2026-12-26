'use client';

import type { AdminPermission } from '@repo/db/constants';

import { BlockLoading, DashboardCard, ErrorState } from '@/components/ui';
import { usePendingBlock } from '@/hooks/dashboard';

import { PendingItem } from './pending-item';

export const PendingBlock = ({ permissions }: { permissions: AdminPermission[] }) => {
  const { data, isPending, isError, error, refetch } = usePendingBlock();

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

    // 건수뿐이라 응답에는 있고 화면에서만 숨긴다 (21번 "화면")
    const canViewAttendance = permissions.includes('ATTENDANCE');
    const canViewInquiries = permissions.includes('INQUIRIES');
    const canViewBoard = permissions.includes('BOARD');
    const hasItem =
      canViewAttendance ||
      canViewInquiries ||
      canViewBoard ||
      data.submitted !== null ||
      data.reviewing !== null;
    if (!hasItem) {
      return <p className="text-14 text-text-secondary">볼 수 있는 항목이 없습니다.</p>;
    }

    return (
      <ul>
        {canViewAttendance && (
          <PendingItem
            label="미확인 출결"
            detail={`어제 ${data.unconfirmed.yesterday} · 오늘 ${data.unconfirmed.today}`}
            count={data.unconfirmed.total}
            countClassName="text-status-error-fg"
            href="/attendance/unconfirmed"
          />
        )}
        {/* APPLICATIONS 권한이 없으면 submitted·reviewing이 null이다 */}
        {data.submitted !== null && (
          <PendingItem
            label="신청 접수"
            detail={data.submitted.cohortNames.join(', ')}
            count={data.submitted.total}
            countClassName="text-status-info-fg"
            href="/applications?status=SUBMITTED"
          />
        )}
        {data.reviewing !== null && (
          <PendingItem
            label="검토 대기"
            detail={`포트폴리오 있음 ${data.reviewing.withPortfolio}건`}
            count={data.reviewing.total}
            countClassName="text-status-caution-fg"
            href="/applications?status=REVIEWING"
          />
        )}
        {canViewInquiries && (
          <PendingItem
            label="미처리 문의"
            detail={`24시간 지난 문의 ${data.inquiries.over24h}건`}
            count={data.inquiries.total}
            href="/inquiries?status=OPEN"
          />
        )}
        {canViewBoard && (
          <PendingItem
            label="게시판 신고"
            detail={`글 ${data.reports.posts} · 댓글 ${data.reports.comments}`}
            count={data.reports.total}
            href="/cms/board?tab=reports"
          />
        )}
      </ul>
    );
  };

  return <DashboardCard title="처리 대기">{renderContent()}</DashboardCard>;
};
