'use client';

import { buttonVariants } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import type { AdminCommentListItem } from '@/lib/schema/board';
import { createBoardDetailHref } from '@/lib/utils/board';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { BoardAuthorName } from './board-author-name';
import { BoardVisibilityBadge } from './board-visibility-badge';

export const CommentTable = ({ comments }: { comments: AdminCommentListItem[] }) => {
  const searchParams = useSearchParams();

  return (
    <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
      <table className="w-full table-fixed text-left text-14 text-text-body">
        <thead className="bg-bg-subtle text-13 text-text-secondary">
          <tr>
            <th className="py-12 pr-12 pl-20">댓글 내용</th>
            <th className="w-[15%] px-12 py-12">작성자</th>
            <th className="w-[15%] px-12 py-12">작성일</th>
            <th className="w-104 px-12 py-12">상태</th>
            <th className="w-104 px-12 py-12">관리</th>
          </tr>
        </thead>
        <tbody>
          {comments.map((comment) => (
            <tr key={comment.id} className="border-t border-border-divider">
              <td className="truncate py-12 pr-12 pl-20 font-bold text-text-primary">
                {comment.content}
              </td>
              <td className="truncate px-12 py-12">
                <BoardAuthorName author={comment.author} />
              </td>
              <td className="px-12 py-12">{formatDotDate(toKstDate(comment.createdAt))}</td>
              <td className="px-12 py-12">
                <BoardVisibilityBadge hiddenAt={comment.hiddenAt} size="table" />
              </td>
              <td className="px-12 py-12">
                <Link
                  href={createBoardDetailHref(searchParams, comment.post.id, comment.id)}
                  className={buttonVariants({ variant: 'secondary', size: 'table' })}
                >
                  상세 보기
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
