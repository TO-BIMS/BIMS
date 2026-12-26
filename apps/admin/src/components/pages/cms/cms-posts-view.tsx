'use client';

import type { CmsPostType } from '@repo/db/constants';
import { Pagination } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ErrorState } from '@/components/ui';
import { useCmsPosts } from '@/hooks/cms';
import type { AdminCmsPostListQuery } from '@/lib/schema/cms';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { CmsPostEmpty } from './cms-post-empty';
import { CmsPostTable } from './cms-post-table';

type CmsPostsViewProps = { query: AdminCmsPostListQuery & { type: CmsPostType } };

export const CmsPostsView = ({ query }: CmsPostsViewProps) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useCmsPosts(query);

  if (isPending) return <p className="text-15 text-text-secondary">글을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    return `/cms/posts?${params}`;
  };
  redirectToLastPage(data.page, getHref);

  if (data.data.length === 0) {
    const isFiltered = Boolean(query.status || query.q);
    return <CmsPostEmpty type={query.type} isFiltered={isFiltered} />;
  }

  return (
    <div className="flex flex-col gap-20">
      <CmsPostTable posts={data.data} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={getHref}
      />
    </div>
  );
};
