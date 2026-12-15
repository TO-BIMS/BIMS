import { cn } from '@repo/ui';

import type { BoardAuthor } from '@/lib/schema/board';

import { AuthorBadge } from './author-badge';

type AuthorLabelProps = {
  author: BoardAuthor;
  /** 목록처럼 제목 밑에 붙을 때 닉네임을 흐리게 한다 */
  muted?: boolean;
};

/**
 * 닉네임 + 기수 뱃지 (docs/specs/10 "기수 뱃지").
 * 탈퇴한 사용자는 "탈퇴한 사용자"만. badges가 [](비수강생·밴 중)이면 뱃지 영역 없이 닉네임만 보인다.
 */
export const AuthorLabel = ({ author, muted = false }: AuthorLabelProps) => {
  if (author.withdrawn || author.nickname === null) {
    return (
      <span className={muted ? 'text-base-400' : 'font-bold text-text-secondary'}>
        탈퇴한 사용자
      </span>
    );
  }

  return (
    <span className={cn('inline-flex flex-wrap items-center', muted ? 'gap-6' : 'gap-10')}>
      <span className={muted ? 'text-text-primary' : 'font-bold text-text-primary'}>
        {author.nickname}
      </span>
      {author.badges.length > 0 && (
        <span
          className="inline-flex flex-wrap items-center gap-4"
          aria-label={`기수: ${author.badges.join(', ')}`}
        >
          {author.badges.map((badge) => (
            <AuthorBadge key={badge} badge={badge} />
          ))}
        </span>
      )}
    </span>
  );
};
