'use client';

import { Notice } from '@repo/ui';

import { ErrorState } from '@/components/ui';
import { usePost } from '@/hooks/board';

import { CommentDetailCard } from './comment-detail-card';
import { PostContent } from './post-content';
import { PostDetailCard } from './post-detail-card';

type PostContentViewProps = { postId: string; commentId?: string; listHref: string };

/** 상세 페이지의 내용. 숨긴 글·댓글도 보인다. commentId가 있으면 맨 위에 그 댓글의 정보를 둔다 (10번) */
export const PostContentView = ({ postId, commentId, listHref }: PostContentViewProps) => {
  const { data: post, isPending, isLoadingError, error, refetch } = usePost(postId);

  if (isPending) return <p className="text-15 text-text-secondary">게시글을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const comment = post.comments.find((item) => item.id === commentId);

  return (
    <div className="flex flex-col gap-24">
      {!commentId && <PostDetailCard post={post} listHref={listHref} />}
      {comment && (
        <CommentDetailCard comment={comment} postTitle={post.title} listHref={listHref} />
      )}
      {commentId && !comment && <Notice tone="error" title="삭제된 댓글입니다." />}
      <PostContent post={post} commentId={commentId} />
    </div>
  );
};
