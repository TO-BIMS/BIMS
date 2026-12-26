import { cn, CohortBadge, richTextContentClass } from '@repo/ui';
import { sanitizePostHtml } from '@repo/ui/html';

import { WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminPostDetail } from '@/lib/schema/board';
import { formatKstDateTime } from '@/lib/utils/date';

import { BoardAvatar } from './board-avatar';
import { BoardVisibilityBadge } from './board-visibility-badge';

// 서버가 지운 이미지 자리에 넣는 <span class="deleted-image">(12번)를 web 글 상세처럼 점선 상자로 그린다
const DELETED_IMAGE_CLASS =
  '[&_.deleted-image]:my-8 [&_.deleted-image]:flex [&_.deleted-image]:min-h-200 [&_.deleted-image]:items-center [&_.deleted-image]:justify-center [&_.deleted-image]:rounded-[12px] [&_.deleted-image]:border-1 [&_.deleted-image]:border-dashed [&_.deleted-image]:border-border-strong [&_.deleted-image]:bg-bg-subtle [&_.deleted-image]:text-14 [&_.deleted-image]:font-bold [&_.deleted-image]:text-text-secondary';

const CARD_CLASS = 'rounded-[20px] border-1 border-border-default bg-bg-surface p-32';

type PostContentProps = { post: AdminPostDetail; commentId?: string };

/** 글 제목, 본문, 댓글 목록. 상세 페이지와 신고 검토 페이지가 함께 쓴다. commentId의 댓글을 강조한다 (10번) */
export const PostContent = ({ post, commentId }: PostContentProps) => (
  <>
    <article className={CARD_CLASS}>
      <h2 className="font-ibm-plex text-26 leading-[36px] font-bold wrap-break-word break-keep text-text-primary">
        {post.title}
      </h2>
      {/* sanitizePostHtml을 거친 HTML만 넣는다 */}
      <div
        className={cn(richTextContentClass, 'mt-24 text-text-body', DELETED_IMAGE_CLASS)}
        dangerouslySetInnerHTML={{ __html: sanitizePostHtml(post.contentHtml) }}
      />
    </article>
    <section className={CARD_CLASS}>
      <h2 className="text-20 leading-[28px] font-bold text-text-primary">
        댓글 <span className="text-text-link">{post.commentCount}</span>
      </h2>
      {post.comments.length === 0 && (
        <p className="mt-20 text-15 text-text-secondary">아직 댓글이 없습니다.</p>
      )}
      <ul className="mt-20">
        {post.comments.map((comment) => (
          <li
            key={comment.id}
            aria-current={comment.id === commentId || undefined}
            className="flex items-start gap-12 border-t-1 border-border-divider p-16 aria-current:rounded-[12px] aria-current:border-transparent aria-current:bg-bg-brand"
          >
            <BoardAvatar author={comment.author} isHighlighted={comment.id === commentId} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-8 text-14 leading-[18px]">
                <span className="font-bold text-text-primary">
                  {comment.author.nickname ?? WITHDRAWN_MEMBER_LABEL}
                </span>
                {comment.author.badges.map((badge) => (
                  <CohortBadge key={badge} badge={badge} />
                ))}
                <time dateTime={comment.createdAt} className="text-text-secondary">
                  {formatKstDateTime(comment.createdAt)}
                </time>
                {comment.hiddenAt && <BoardVisibilityBadge hiddenAt={comment.hiddenAt} />}
              </div>
              <p className="mt-4 text-15 leading-[22px] wrap-break-word whitespace-pre-wrap text-text-primary">
                {comment.content}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  </>
);
