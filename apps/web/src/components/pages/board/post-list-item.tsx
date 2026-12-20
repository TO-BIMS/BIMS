import { cn } from '@repo/ui';
import Link from 'next/link';

import { CohortBadge } from '@/components/ui';
import type { PostListItem as PostListItemData } from '@/lib/schema/board';
import { isEdited } from '@/lib/utils/board';
import { formatDate } from '@/lib/utils/date';

import { AuthorLabel } from './author-label';

/** sm 이상 열: 번호 | 제목 | 기수 뱃지 | 작성자 | 작성일 (post-list.tsx 열 제목과 같이 쓴다) */
export const POST_ROW_COLUMNS = 'sm:grid-cols-[48px_minmax(0,1fr)_160px_104px_88px]';

/**
 * 목록 한 줄 (Figma 커뮤니티 목록)
 * - sm 이상: 번호 | 제목 [댓글 수] | 기수 뱃지 | 작성자 | 작성일
 * - 모바일: 제목 아래에 작성자(닉네임 + 뱃지)와 작성일. 번호는 숨긴다
 */
export const PostListItem = ({ post, number }: { post: PostListItemData; number: number }) => {
  const { author } = post;
  const isWithdrawn = author.withdrawn || author.nickname === null;

  return (
    <li className="border-b-1 border-border-divider last:border-b-0">
      <Link
        href={`/board/${post.id}`}
        className={cn(
          'block px-20 py-16 hover:bg-bg-subtle sm:grid sm:items-center sm:gap-16',
          POST_ROW_COLUMNS,
        )}
      >
        <span className="hidden text-center text-13 leading-[18px] text-text-secondary tabular-nums sm:block">
          {number}
        </span>

        <div className="flex min-w-0 items-center gap-6">
          <p className="truncate text-15 leading-[22px] font-bold text-text-primary">
            {post.title}
          </p>
          {/* 10번 "댓글 수": 목록은 제목 옆 [3], 0개면 표시하지 않는다 */}
          {post.commentCount > 0 && (
            <span
              className="shrink-0 text-14 leading-[20px] font-medium text-text-link tabular-nums"
              aria-label={`댓글 ${post.commentCount}개`}
            >
              [{post.commentCount}]
            </span>
          )}
          {isEdited(post) && (
            <span className="shrink-0 text-12 leading-[16px] text-base-400">(수정됨)</span>
          )}
        </div>

        {/* 모바일: 작성자·작성일을 제목 아래 한 줄로 */}
        <div className="mt-6 flex flex-wrap items-center gap-8 text-13 leading-[18px] text-text-secondary sm:hidden">
          <AuthorLabel author={author} muted />
          <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
        </div>

        {/* 10번 "기수 뱃지": 뱃지가 없으면(탈퇴·밴·비수강생) 빈 칸 안내 없이 비워 둔다 */}
        <span className="hidden flex-wrap justify-end gap-4 sm:flex">
          {!isWithdrawn && author.badges.map((badge) => <CohortBadge key={badge} badge={badge} />)}
        </span>

        <span
          className={cn(
            'hidden truncate text-13 leading-[18px] sm:block',
            isWithdrawn ? 'text-base-400' : 'text-text-body',
          )}
        >
          {isWithdrawn ? '탈퇴한 사용자' : author.nickname}
        </span>

        <time
          dateTime={post.createdAt}
          className="hidden text-13 leading-[18px] text-text-secondary tabular-nums sm:block"
        >
          {formatDate(post.createdAt)}
        </time>
      </Link>
    </li>
  );
};
