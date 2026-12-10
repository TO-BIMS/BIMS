import { cn } from '@repo/ui';

import { getAuthorTags } from '@/lib/utils/board';
import type { Author } from '@/types';

import { AuthorBadge } from './author-badge';

type AuthorLabelProps = {
  author: Author;
  /** 목록처럼 제목 밑에 붙을 때 닉네임을 흐리게 한다 */
  muted?: boolean;
};

/**
 * 닉네임 + 작성자 태그(최소 1개, getAuthorTags).
 * 탈퇴한 사용자는 "탈퇴한 사용자"와 '탈퇴' 태그를 회색으로, 정지된 회원은 닉네임에 취소선을 긋는다.
 */
export const AuthorLabel = ({ author, muted = false }: AuthorLabelProps) => {
  const tags = getAuthorTags(author);

  return (
    <span className="inline-flex flex-wrap items-center gap-6">
      {author.withdrawn ? (
        <span className="text-neutral-400">탈퇴한 사용자</span>
      ) : (
        <span
          className={cn(
            muted ? 'text-neutral-500' : 'font-medium text-neutral-800',
            author.banned && 'text-neutral-400 line-through',
          )}
        >
          {author.nickname}
        </span>
      )}
      <span
        className="inline-flex flex-wrap items-center gap-4"
        aria-label={`작성자 태그: ${tags.map((tag) => tag.label).join(', ')}`}
      >
        {tags.map((tag) => (
          <AuthorBadge key={`${tag.kind}-${tag.label}`} tag={tag} />
        ))}
      </span>
    </span>
  );
};
