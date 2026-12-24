import { Button, buttonVariants, ModalTemplate, Notice } from '@repo/ui';
import Link from 'next/link';

import { useSetPostHidden } from '@/hooks/board';
import type { AdminPostListItem } from '@/lib/schema/board';
import { formatKstDateTime } from '@/lib/utils/date';

import { AuthorBanButton } from './author-ban-button';
import { BoardVisibilityBadge } from './board-visibility-badge';
import { PostDeleteButton } from './post-delete-button';

type PostDetailModalProps = { post: AdminPostListItem; onClose: () => void };

export const PostDetailModal = ({ post, onClose }: PostDetailModalProps) => {
  const { mutate, isPending, error } = useSetPostHidden(post.id);

  return (
    <ModalTemplate
      className="w-640"
      title={
        <>
          게시글 상세
          <Link
            href={`/cms/board/posts/${post.id}`}
            target="_blank"
            className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'ml-auto' })}
          >
            본문 보기
          </Link>
        </>
      }
      actions={
        <>
          <Button onClick={() => mutate(!post.hiddenAt)} disabled={isPending}>
            {post.hiddenAt ? '숨김 해제' : '숨김'}
          </Button>
          <PostDeleteButton postId={post.id} />
          <AuthorBanButton author={post.author} />
          <Button variant="outline" className="ml-auto" onClick={onClose}>
            닫기
          </Button>
        </>
      }
    >
      <dl className="grid grid-cols-[92px_1fr] gap-x-16 gap-y-16 text-15 leading-[22px]">
        <dt className="text-text-secondary">제목</dt>
        <dd className="break-all text-text-primary">{post.title}</dd>
        <dt className="text-text-secondary">작성자</dt>
        <dd className="break-all text-text-primary">
          {post.author.withdrawn
            ? '탈퇴한 사용자'
            : `${post.author.nickname} · ${post.author.email}`}
        </dd>
        <dt className="text-text-secondary">작성 시각</dt>
        <dd className="text-text-primary">{formatKstDateTime(post.createdAt)}</dd>
        <dt className="text-text-secondary">댓글 수</dt>
        <dd className="text-text-primary">{post.commentCount}개</dd>
        <dt className="text-text-secondary">상태</dt>
        <dd>
          <BoardVisibilityBadge hiddenAt={post.hiddenAt} />
        </dd>
      </dl>
      {error && <Notice tone="error" title={error.message} />}
    </ModalTemplate>
  );
};
