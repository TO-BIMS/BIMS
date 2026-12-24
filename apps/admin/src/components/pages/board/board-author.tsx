import { cn, CohortBadge } from '@repo/ui';

import { WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminBoardAuthor } from '@/lib/schema/board';

const AVATAR_CLASSES = new Map([
  ['FE', 'bg-track-fe'],
  ['BE', 'bg-track-be'],
  ['AI', 'bg-track-ai'],
]);

/** 본문 화면의 작성자. 첫 글자 원의 색은 첫 기수 뱃지("FE 16기")의 과정 색 */
export const BoardAuthor = ({ author }: { author: AdminBoardAuthor }) => {
  const name = author.nickname ?? WITHDRAWN_MEMBER_LABEL;
  const course = author.badges[0]?.split(' ')[0] ?? '';

  return (
    <span className="inline-flex items-center gap-8">
      <span
        aria-hidden
        className={cn(
          'inline-flex size-32 shrink-0 items-center justify-center rounded-full text-13 font-bold text-text-primary',
          AVATAR_CLASSES.get(course) ?? 'bg-bg-brand',
        )}
      >
        {author.nickname ? Array.from(author.nickname)[0] : '?'}
      </span>
      <span className="font-bold text-text-primary">{name}</span>
      {author.badges.map((badge) => (
        <CohortBadge key={badge} badge={badge} />
      ))}
    </span>
  );
};
