'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ErrorState } from '@/components/ui';
import { useComments } from '@/hooks/board';
import type { AdminCommentListQuery } from '@/lib/schema/board';
import { createBoardHref } from '@/lib/utils/board';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { BoardEmpty } from './board-empty';
import { CommentTable } from './comment-table';

export const CommentsView = ({ query }: { query: AdminCommentListQuery }) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useComments(query);

  if (isPending) return <p className="text-15 text-text-secondary">댓글을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => createBoardHref(searchParams, 'page', String(page));
  redirectToLastPage(data.page, getHref);

  if (data.data.length === 0) {
    const isFiltered = query.visibility !== 'ALL' || Boolean(query.q);
    return <BoardEmpty tab="comments" isFiltered={isFiltered} />;
  }

  return (
    <div className="flex flex-col gap-20">
      <CommentTable comments={data.data} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={getHref}
      />
    </div>
  );
};
