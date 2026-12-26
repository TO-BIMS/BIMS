'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';

import { ErrorState } from '@/components/ui';
import { useApplications } from '@/hooks/applications';
import type { ApplicationListQuery } from '@/lib/schema/applications';
import { createApplicationHref } from '@/lib/utils/applications';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { ApplicationEmpty } from './application-empty';
import { ApplicationTable } from './application-table';

type ApplicationsViewProps = { query: ApplicationListQuery; today: string };

export const ApplicationsView = ({ query, today }: ApplicationsViewProps) => {
  const { data, isPending, isLoadingError, error, refetch } = useApplications(query);

  if (isPending) return <p className="text-15 text-text-secondary">신청을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => createApplicationHref(query, 'page', String(page));
  redirectToLastPage(data.page, getHref);

  if (data.data.length === 0) {
    const isFiltered = Boolean(query.cohortId || query.status || query.q);
    return <ApplicationEmpty isFiltered={isFiltered} />;
  }

  return (
    <div className="flex flex-col gap-20">
      <ApplicationTable applications={data.data} today={today} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={getHref}
      />
    </div>
  );
};
