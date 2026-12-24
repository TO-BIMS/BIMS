'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ErrorState } from '@/components/ui';
import { useComments } from '@/hooks/board';
import type { AdminCommentListQuery } from '@/lib/schema/board';

import { BoardEmpty } from './board-empty';
import { CommentTable } from './comment-table';

export const CommentsView = ({ query }: { query: AdminCommentListQuery }) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useComments(query);

  if (isPending) return <p className="text-15 text-text-secondary">댓글을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  if (data.data.length === 0) {
    // 마지막 쪽의 댓글을 다 지웠으면 다른 쪽에 댓글이 남아 있다
    const isFiltered = query.visibility !== 'ALL' || Boolean(query.q) || data.page.total > 0;
    return <BoardEmpty tab="comments" isFiltered={isFiltered} />;
  }

  const getHref = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    return `/cms/board?${params}`;
  };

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
