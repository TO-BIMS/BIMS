'use client';

import { cn, Notice, richTextContentClass } from '@repo/ui';
import { sanitizePostHtml } from '@repo/ui/html';

import { ErrorState } from '@/components/ui';
import { usePost } from '@/hooks/board';
import { formatKstDateTime } from '@/lib/utils/date';

import { BoardAuthor } from './board-author';
import { BoardVisibilityBadge } from './board-visibility-badge';
import { CommentDetailCard } from './comment-detail-card';
import { PostDetailCard } from './post-detail-card';

// 서버가 지운 이미지 자리에 넣는 <span class="deleted-image">(12번)를 web 글 상세처럼 점선 상자로 그린다
const DELETED_IMAGE_CLASS =
  '[&_.deleted-image]:my-8 [&_.deleted-image]:flex [&_.deleted-image]:min-h-200 [&_.deleted-image]:items-center [&_.deleted-image]:justify-center [&_.deleted-image]:rounded-[12px] [&_.deleted-image]:border-1 [&_.deleted-image]:border-dashed [&_.deleted-image]:border-border-strong [&_.deleted-image]:bg-bg-subtle [&_.deleted-image]:text-14 [&_.deleted-image]:font-bold [&_.deleted-image]:text-text-secondary';

const CARD_CLASS = 'rounded-[20px] border-1 border-border-default bg-bg-surface px-48 py-40';

type PostContentViewProps = { postId: string; commentId?: string; listHref: string };

/** 상세 페이지의 내용. 숨긴 글·댓글도 보인다. commentId가 있으면 맨 위에 그 댓글의 정보를 둔다 (10번) */
export const PostContentView = ({ postId, commentId, listHref }: PostContentViewProps) => {
  const { data: post, isPending, isLoadingError, error, refetch } = usePost(postId);

  if (isPending) return <p className="text-15 text-text-secondary">게시글을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const comment = post.comments.find((item) => item.id === commentId);

  return (
    // SPEC: 10 web 글 상세와 같은 본문 폭 976px
    <div className="flex w-full max-w-976 flex-col gap-24">
      {!commentId && <PostDetailCard post={post} listHref={listHref} />}
      {comment && (
        <CommentDetailCard comment={comment} postTitle={post.title} listHref={listHref} />
      )}
      {commentId && !comment && <Notice tone="error" title="삭제된 댓글입니다." />}
      <article className={CARD_CLASS}>
        <h2 className="font-ibm-plex text-26 leading-[36px] font-bold wrap-break-word break-keep text-text-primary">
          {post.title}
        </h2>
        <div className="mt-12 flex flex-wrap items-center gap-10 text-14 leading-[18px]">
          <BoardAuthor author={post.author} />
          <time dateTime={post.createdAt} className="text-text-secondary">
            {formatKstDateTime(post.createdAt)}
          </time>
          <BoardVisibilityBadge hiddenAt={post.hiddenAt} />
        </div>
        <hr className="my-28 border-border-divider" />
        {/* sanitizePostHtml을 거친 HTML만 넣는다 */}
        <div
          className={cn(richTextContentClass, 'text-text-body', DELETED_IMAGE_CLASS)}
          dangerouslySetInnerHTML={{ __html: sanitizePostHtml(post.contentHtml) }}
        />
      </article>
      <section className={CARD_CLASS}>
        <h2 className="text-20 leading-[28px] font-bold text-text-primary">
          댓글 <span className="text-text-link">{post.commentCount}</span>
        </h2>
        {post.comments.length === 0 && (
          <p className="mt-16 text-15 text-text-secondary">아직 댓글이 없습니다.</p>
        )}
        <ul className="mt-16">
          {post.comments.map((comment) => (
            <li
              key={comment.id}
              aria-current={comment.id === commentId || undefined}
              className="border-t-1 border-border-divider py-20 aria-current:-mx-16 aria-current:rounded-[12px] aria-current:bg-bg-brand-subtle aria-current:px-16"
            >
              <div className="flex flex-wrap items-center gap-10 text-14 leading-[18px]">
                <BoardAuthor author={comment.author} />
                <time dateTime={comment.createdAt} className="text-text-secondary">
                  {formatKstDateTime(comment.createdAt)}
                </time>
                {comment.hiddenAt && <BoardVisibilityBadge hiddenAt={comment.hiddenAt} />}
              </div>
              <p className="mt-4 pl-40 text-15 leading-[22px] wrap-break-word whitespace-pre-wrap text-text-primary">
                {comment.content}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
