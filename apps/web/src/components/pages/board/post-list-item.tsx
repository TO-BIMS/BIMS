import Link from 'next/link';

import type { PostListItem as PostListItemData } from '@/lib/schema/board';
import { isEdited } from '@/lib/utils/board';
import { formatDate } from '@/lib/utils/date';

import { AuthorLabel } from './author-label';
import { CommentCount } from './comment-count';

/**
 * 목록 한 줄
 * - 제목 밑에 작성자(닉네임 + 뱃지)
 * - 모바일: 작성자 옆에 작성일 / sm 이상: 작성일은 오른쪽 열(post-list.tsx 열 제목과 너비를 맞춘다)
 */
export const PostListItem = ({ post }: { post: PostListItemData }) => (
  <li className="border-b-1 border-border-divider last:border-b-0">
    <Link
      href={`/board/${post.id}`}
      className="block px-20 py-16 hover:bg-bg-subtle sm:grid sm:grid-cols-[minmax(0,1fr)_96px] sm:items-center sm:gap-16"
    >
      <div>
        <div className="flex items-center gap-8">
          <p className="truncate text-16 leading-[24px] font-bold text-text-primary">
            {post.title}
          </p>
          {isEdited(post) && (
            <span className="shrink-0 text-12 leading-[16px] text-base-400">(수정됨)</span>
          )}
          {/* 10번 "댓글 수": 0개면 목록에는 표시하지 않는다(상세는 "댓글 0") */}
          {post.commentCount > 0 && <CommentCount count={post.commentCount} />}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-8 text-14 leading-[20px] text-text-secondary">
          <AuthorLabel author={post.author} muted />
          <time dateTime={post.createdAt} className="sm:hidden">
            {formatDate(post.createdAt)}
          </time>
        </div>
      </div>
      <time
        dateTime={post.createdAt}
        className="hidden text-right text-14 leading-[20px] text-text-secondary sm:block"
      >
        {formatDate(post.createdAt)}
      </time>
    </Link>
  </li>
);
