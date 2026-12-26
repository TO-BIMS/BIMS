'use client';

import { EmptyState, Pagination } from '@repo/ui';
import Link from 'next/link';

import { ErrorState } from '@/components/ui';
import { useAuditLogs } from '@/hooks/audit-logs';
import type { AuditLogListQuery } from '@/lib/schema/audit-logs';
import { createAuditLogHref } from '@/lib/utils/audit-logs';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { AuditLogTable } from './audit-log-table';

export const AuditLogsView = ({ query }: { query: AuditLogListQuery }) => {
  const { data, isPending, isLoadingError, error, refetch } = useAuditLogs(query);

  if (isPending) {
    return <p className="text-15 text-text-secondary">감사 로그를 불러오는 중입니다…</p>;
  }
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  const getHref = (page: number) => createAuditLogHref(query.action, page);
  redirectToLastPage(data.page, getHref);

  if (data.data.length === 0) {
    return (
      <EmptyState
        title="감사 로그가 없습니다."
        description={query.action && '다른 작업 종류를 골라 보세요.'}
      />
    );
  }

  return (
    <div className="flex flex-col gap-20">
      <AuditLogTable logs={data.data} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={getHref}
      />
    </div>
  );
};
