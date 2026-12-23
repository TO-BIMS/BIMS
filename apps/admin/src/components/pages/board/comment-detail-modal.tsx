import { Button, buttonVariants, ModalTemplate, Notice } from '@repo/ui';
import Link from 'next/link';

import { useSetCommentHidden } from '@/hooks/board';
import type { AdminCommentListItem } from '@/lib/schema/board';
import { formatKstDateTime } from '@/lib/utils/date';

import { AuthorBanButton } from './author-ban-button';
import { BoardVisibilityBadge } from './board-visibility-badge';
import { CommentDeleteButton } from './comment-delete-button';

type CommentDetailModalProps = { comment: AdminCommentListItem; onClose: () => void };

export const CommentDetailModal = ({ comment, onClose }: CommentDetailModalProps) => {
  const { mutate, isPending, error } = useSetCommentHidden(comment.id);

  return (
    <ModalTemplate
      className="w-640"
      title={
        <>
          댓글 상세
          <Link
            href={`/cms/board/posts/${comment.post.id}`}
            target="_blank"
            className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'ml-auto' })}
          >
            본문 보기
          </Link>
        </>
      }
      actions={
        <>
          <Button onClick={() => mutate(!comment.hiddenAt)} disabled={isPending}>
            {comment.hiddenAt ? '숨김 해제' : '숨김'}
          </Button>
          <CommentDeleteButton commentId={comment.id} />
          <AuthorBanButton author={comment.author} />
          <Button variant="outline" className="ml-auto" onClick={onClose}>
            닫기
          </Button>
        </>
      }
    >
      <dl className="grid grid-cols-[92px_1fr] gap-x-16 gap-y-16 text-15 leading-[22px]">
        <dt className="text-text-secondary">달린 글</dt>
        <dd className="break-all text-text-primary">{comment.post.title}</dd>
        <dt className="text-text-secondary">작성자</dt>
        <dd className="break-all text-text-primary">
          {comment.author.withdrawn
            ? '탈퇴한 사용자'
            : `${comment.author.nickname} · ${comment.author.email}`}
        </dd>
        <dt className="text-text-secondary">작성 시각</dt>
        <dd className="text-text-primary">{formatKstDateTime(comment.createdAt)}</dd>
        <dt className="text-text-secondary">상태</dt>
        <dd>
          <BoardVisibilityBadge hiddenAt={comment.hiddenAt} />
        </dd>
      </dl>
      <p className="rounded-md border-l-4 border-border-default bg-bg-subtle px-18 py-16 text-14 leading-[22px] wrap-break-word whitespace-pre-wrap text-text-body">
        {comment.content}
      </p>
      {error && <Notice tone="error" title={error.message} />}
    </ModalTemplate>
  );
};
