import { Button, Notice } from '@repo/ui';

import { useSetPostHidden } from '@/hooks/board';
import { WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminPostListItem } from '@/lib/schema/board';
import { formatKstDateTime } from '@/lib/utils/date';

import { AuthorBanButton } from './author-ban-button';
import { BoardVisibilityBadge } from './board-visibility-badge';
import { PostDeleteButton } from './post-delete-button';

type PostDetailCardProps = { post: AdminPostListItem; listHref: string };

// SPEC: 10 PM 결정(2026-12-24) 게시글·댓글 정보와 처리 버튼을 모달 대신 상세 페이지의 맨 위에 둔다
export const PostDetailCard = ({ post, listHref }: PostDetailCardProps) => {
  const { mutate, isPending, error } = useSetPostHidden(post.id);

  return (
    <section className="flex flex-col gap-24 rounded-[20px] border-1 border-border-default bg-bg-surface p-32">
      <dl className="grid grid-cols-[92px_1fr] gap-16 text-15 leading-[22px]">
        <dt className="font-bold text-text-secondary">제목</dt>
        <dd className="break-all text-text-primary">{post.title}</dd>
        <dt className="font-bold text-text-secondary">작성자</dt>
        <dd className="break-all text-text-primary">
          {post.author.withdrawn
            ? WITHDRAWN_MEMBER_LABEL
            : `${post.author.nickname} · ${post.author.email}`}
        </dd>
        <dt className="font-bold text-text-secondary">작성 시각</dt>
        <dd className="text-text-primary">{formatKstDateTime(post.createdAt)}</dd>
        <dt className="font-bold text-text-secondary">댓글 수</dt>
        <dd className="text-text-primary">{post.commentCount}개</dd>
        <dt className="self-center font-bold text-text-secondary">상태</dt>
        <dd>
          <BoardVisibilityBadge hiddenAt={post.hiddenAt} size="sm" />
        </dd>
      </dl>
      <div className="flex gap-8">
        <Button onClick={() => mutate(!post.hiddenAt)} disabled={isPending}>
          {post.hiddenAt ? '숨김 해제' : '숨김'}
        </Button>
        <PostDeleteButton postId={post.id} listHref={listHref} />
        <AuthorBanButton author={post.author} />
      </div>
      {error && <Notice tone="error" title={error.message} />}
    </section>
  );
};
