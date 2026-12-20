import { CohortBadge } from '@/components/ui';
import type { BoardAuthor } from '@/lib/schema/board';

type AuthorLabelProps = {
  author: BoardAuthor;
};

/**
 * 닉네임 + 기수 뱃지 (docs/specs/10 "기수 뱃지").
 * 탈퇴한 사용자는 "탈퇴한 사용자"만. badges가 [](비수강생·밴 중)이면 뱃지 영역 없이 닉네임만 보인다.
 */
export const AuthorLabel = ({ author }: AuthorLabelProps) => {
  if (author.withdrawn || author.nickname === null) {
    return <span className="font-bold text-text-secondary">탈퇴한 사용자</span>;
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-10">
      <span className="font-bold text-text-primary">{author.nickname}</span>
      {author.badges.length > 0 && (
        <span
          className="inline-flex flex-wrap items-center gap-4"
          aria-label={`기수: ${author.badges.join(', ')}`}
        >
          {author.badges.map((badge) => (
            <CohortBadge key={badge} badge={badge} />
          ))}
        </span>
      )}
    </span>
  );
};
