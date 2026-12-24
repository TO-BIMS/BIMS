import type { AdminCommentListItem } from '@/lib/schema/board';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { BoardVisibilityBadge } from './board-visibility-badge';
import { CommentDetailButton } from './comment-detail-button';

export const CommentTable = ({ comments }: { comments: AdminCommentListItem[] }) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full table-fixed text-left text-14 text-text-body">
      <thead className="bg-bg-subtle text-13 text-text-secondary">
        <tr>
          <th className="w-1/2 px-12 py-12">댓글 내용</th>
          <th className="w-[15%] px-12 py-12">작성자</th>
          <th className="w-[15%] px-12 py-12">작성일</th>
          <th className="w-[10%] px-12 py-12">상태</th>
          <th className="w-[10%] px-12 py-12">관리</th>
        </tr>
      </thead>
      <tbody>
        {comments.map((comment) => (
          <tr key={comment.id} className="border-t border-border-divider">
            <td className="truncate px-12 py-12 font-bold text-text-primary">{comment.content}</td>
            <td className="truncate px-12 py-12">
              {comment.author.withdrawn ? '탈퇴한 사용자' : comment.author.nickname}
            </td>
            <td className="px-12 py-12">{formatDotDate(toKstDate(comment.createdAt))}</td>
            <td className="px-12 py-12">
              <BoardVisibilityBadge hiddenAt={comment.hiddenAt} />
            </td>
            <td className="px-12 py-12">
              <CommentDetailButton comment={comment} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
