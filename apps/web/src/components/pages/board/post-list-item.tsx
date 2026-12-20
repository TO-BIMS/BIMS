import { cn } from '@repo/ui';
import Link from 'next/link';

import { CohortBadge } from '@/components/ui';
import type { PostListItem as PostListItemData } from '@/lib/schema/board';
import { isEdited } from '@/lib/utils/board';
import { formatDate } from '@/lib/utils/date';

/** md 이상 열: 번호 | 제목·기수 뱃지 | 작성자 | 작성일 (post-list.tsx 열 제목과 같이 쓴다) */
export const POST_ROW_COLUMNS = 'md:grid-cols-[64px_minmax(0,1fr)_160px_124px]';

/**
 * 목록 한 줄 (Figma 커뮤니티 목록)
 * - md 이상: 번호 | 제목 [댓글 수] … 기수 뱃지 | 작성자 | 작성일
 * - 모바일: 제목 [댓글 수] … 기수 뱃지, 그 아래 작성자와 작성일. 번호는 숨긴다
 */
export const PostListItem = ({ post, number }: { post: PostListItemData; number: number }) => {
  const { author } = post;
  const isWithdrawn = author.withdrawn || author.nickname === null;

  return (
    <li className="border-b-1 border-border-divider last:border-b-0">
      <Link
        href={`/board/${post.id}`}
        className={cn(
          'block px-16 py-18 hover:bg-bg-subtle md:grid md:items-center md:gap-16 md:px-20',
          POST_ROW_COLUMNS,
        )}
      >
        <span className="hidden text-center text-14 leading-[22px] text-text-secondary tabular-nums md:block">
          {number}
        </span>

        <div className="flex items-start justify-between gap-16">
          <div className="flex min-w-0 items-baseline gap-6">
            <p className="line-clamp-2 min-w-0 text-16 leading-[24px] font-bold wrap-break-word break-keep text-text-primary md:line-clamp-1">
              {post.title}
            </p>
            {/* 10번 "댓글 수": 목록은 제목 옆 [3], 0개면 표시하지 않는다 */}
            {post.commentCount > 0 && (
              <span
                className="shrink-0 text-14 font-bold text-text-link tabular-nums"
                aria-label={`댓글 ${post.commentCount}개`}
              >
                [{post.commentCount}]
              </span>
            )}
            {isEdited(post) && <span className="shrink-0 text-12 text-text-muted">(수정됨)</span>}
          </div>
          {/* 10번 "기수 뱃지": 뱃지가 없으면(탈퇴·밴·비수강생) 빈 칸 안내 없이 비워 둔다 */}
          {!isWithdrawn && author.badges.length > 0 && (
            <span className="flex shrink-0 gap-6">
              {author.badges.map((badge) => (
                <CohortBadge key={badge} badge={badge} />
              ))}
            </span>
          )}
        </div>

        {/* 모바일은 제목 아래 한 줄, md 이상은 각각 표의 한 칸 */}
        <div className="mt-15 flex gap-16 text-14 leading-[22px] md:contents">
          <span className={cn('truncate', isWithdrawn ? 'text-text-muted' : 'text-text-primary')}>
            {isWithdrawn ? '탈퇴한 사용자' : author.nickname}
          </span>
          <time dateTime={post.createdAt} className="text-text-secondary tabular-nums">
            {formatDate(post.createdAt)}
          </time>
        </div>
      </Link>
    </li>
  );
};
