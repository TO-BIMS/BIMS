'use client';

import { Pagination, useModal } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { ErrorState } from '@/components/ui';
import { useReports } from '@/hooks/board';
import type { AdminBoardReport, AdminBoardReportListQuery } from '@/lib/schema/board';
import { createBoardHref } from '@/lib/utils/board';

import { BoardEmpty } from './board-empty';
import { ReportReviewModal } from './report-review-modal';
import { ReportTable } from './report-table';

export const ReportsView = ({ query }: { query: AdminBoardReportListQuery }) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useReports(query);
  const [selected, setSelected] = useState<AdminBoardReport | null>(null);
  // 처리한 신고가 목록에서 빠져도 안내 문구가 남도록 모달을 표의 줄이 아니라 여기에 둔다
  const { open, modal } = useModal((close) => {
    const latest = data?.data.find((report) => report.id === selected?.id) ?? selected;
    return latest && <ReportReviewModal report={latest} onClose={close} />;
  });

  if (isPending) return <p className="text-15 text-text-secondary">신고를 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const handleReview = (report: AdminBoardReport) => {
    setSelected(report);
    open();
  };
  // 없는 쪽을 열었으면 다른 쪽에 신고가 남아 있다
  const isFiltered = Boolean(query.status || query.targetType) || data.page.total > 0;

  return (
    <>
      {data.data.length === 0 ? (
        <BoardEmpty tab="reports" isFiltered={isFiltered} />
      ) : (
        <div className="flex flex-col gap-20">
          <ReportTable reports={data.data} onReview={handleReview} />
          <Pagination
            linkComponent={Link}
            currentPage={data.page.page}
            totalPages={data.page.totalPages}
            getHref={(page) => createBoardHref(searchParams, 'page', String(page))}
          />
        </div>
      )}
      {modal}
    </>
  );
};
