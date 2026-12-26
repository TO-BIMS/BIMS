'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ErrorState } from '@/components/ui';
import { useReports } from '@/hooks/board';
import type { AdminBoardReportListQuery } from '@/lib/schema/board';
import { createBoardHref } from '@/lib/utils/board';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { BoardEmpty } from './board-empty';
import { ReportTable } from './report-table';

export const ReportsView = ({ query }: { query: AdminBoardReportListQuery }) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useReports(query);

  if (isPending) return <p className="text-15 text-text-secondary">신고를 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => createBoardHref(searchParams, 'page', String(page));
  redirectToLastPage(data.page, getHref);

  if (data.data.length === 0) {
    const isFiltered = Boolean(query.status || query.targetType);
    return <BoardEmpty tab="reports" isFiltered={isFiltered} />;
  }

  return (
    <div className="flex flex-col gap-20">
      <ReportTable reports={data.data} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={getHref}
      />
    </div>
  );
};
