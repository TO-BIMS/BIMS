'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ErrorState } from '@/components/ui';
import { usePosts } from '@/hooks/board';
import type { AdminPostListQuery } from '@/lib/schema/board';
import { createBoardHref } from '@/lib/utils/board';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { BoardEmpty } from './board-empty';
import { PostTable } from './post-table';

export const PostsView = ({ query }: { query: AdminPostListQuery }) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = usePosts(query);

  if (isPending) return <p className="text-15 text-text-secondary">게시글을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => createBoardHref(searchParams, 'page', String(page));
  redirectToLastPage(data.page, getHref);

  if (data.data.length === 0) {
    const isFiltered = query.visibility !== 'ALL' || Boolean(query.q);
    return <BoardEmpty tab="posts" isFiltered={isFiltered} />;
  }

  return (
    <div className="flex flex-col gap-20">
      <PostTable posts={data.data} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={getHref}
      />
    </div>
  );
};
