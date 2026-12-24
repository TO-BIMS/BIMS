import { Button, Notice } from '@repo/ui';

import { useSetCommentHidden } from '@/hooks/board';
import { WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminBoardComment } from '@/lib/schema/board';
import { formatKstDateTime } from '@/lib/utils/date';

import { AuthorBanButton } from './author-ban-button';
import { BoardVisibilityBadge } from './board-visibility-badge';
import { CommentDeleteButton } from './comment-delete-button';

type CommentDetailCardProps = { comment: AdminBoardComment; postTitle: string; listHref: string };

/** 댓글로 들어온 상세 페이지의 맨 위 카드 (10번) */
export const CommentDetailCard = ({ comment, postTitle, listHref }: CommentDetailCardProps) => {
  const { mutate, isPending, error } = useSetCommentHidden(comment.id);

  return (
    <section className="flex flex-col gap-20 rounded-[20px] border-1 border-border-default bg-bg-surface px-32 py-28">
      <dl className="grid grid-cols-[92px_1fr] gap-16 text-15 leading-[22px]">
        <dt className="text-text-secondary">달린 글</dt>
        <dd className="break-all text-text-primary">{postTitle}</dd>
        <dt className="text-text-secondary">작성자</dt>
        <dd className="break-all text-text-primary">
          {comment.author.withdrawn
            ? WITHDRAWN_MEMBER_LABEL
            : `${comment.author.nickname} · ${comment.author.email}`}
        </dd>
        <dt className="text-text-secondary">작성 시각</dt>
        <dd className="text-text-primary">{formatKstDateTime(comment.createdAt)}</dd>
        <dt className="self-center text-text-secondary">상태</dt>
        <dd>
          <BoardVisibilityBadge hiddenAt={comment.hiddenAt} />
        </dd>
      </dl>
      <p className="rounded-md border-l-4 border-border-default bg-bg-subtle px-18 py-16 text-14 leading-[22px] wrap-break-word whitespace-pre-wrap text-text-body">
        {comment.content}
      </p>
      <div className="flex gap-12">
        <Button onClick={() => mutate(!comment.hiddenAt)} disabled={isPending}>
          {comment.hiddenAt ? '숨김 해제' : '숨김'}
        </Button>
        <CommentDeleteButton commentId={comment.id} listHref={listHref} />
        <AuthorBanButton author={comment.author} />
      </div>
      {error && <Notice tone="error" title={error.message} />}
    </section>
  );
};
