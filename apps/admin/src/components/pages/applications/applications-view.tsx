'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';

import { ErrorState } from '@/components/ui';
import { useApplications } from '@/hooks/applications';
import type { ApplicationListQuery } from '@/lib/schema/applications';
import { createApplicationHref } from '@/lib/utils/applications';

import { ApplicationEmpty } from './application-empty';
import { ApplicationTable } from './application-table';

type ApplicationsViewProps = { query: ApplicationListQuery; today: string };

export const ApplicationsView = ({ query, today }: ApplicationsViewProps) => {
  const { data, isPending, isLoadingError, error, refetch } = useApplications(query);

  if (isPending) return <p className="text-15 text-text-secondary">신청을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  if (data.data.length === 0) {
    // 없는 쪽을 열었으면 다른 쪽에 신청이 남아 있다
    const isFiltered = Boolean(query.cohortId || query.status || query.q) || data.page.total > 0;
    return <ApplicationEmpty isFiltered={isFiltered} />;
  }

  return (
    <div className="flex flex-col gap-20">
      <ApplicationTable applications={data.data} today={today} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={(page) => createApplicationHref(query, 'page', String(page))}
      />
    </div>
  );
};
