import { cn } from '@repo/ui';

import type { AdminBoardAuthor } from '@/lib/schema/board';

const AVATAR_CLASSES = new Map([
  ['FE', 'bg-track-fe'],
  ['BE', 'bg-track-be'],
  ['AI', 'bg-track-ai'],
]);

type BoardAvatarProps = { author: AdminBoardAuthor; isHighlighted: boolean };

/** 댓글 작성자의 첫 글자 원. 색은 첫 기수 뱃지("FE 16기")의 과정 색 */
export const BoardAvatar = ({ author, isHighlighted }: BoardAvatarProps) => {
  const course = author.badges[0]?.split(' ')[0] ?? '';

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-32 shrink-0 items-center justify-center rounded-full text-13 font-bold text-text-primary',
        // 강조한 댓글은 배경이 bg-brand라 원이 묻히지 않게 흰색으로 둔다
        AVATAR_CLASSES.get(course) ?? (isHighlighted ? 'bg-bg-surface' : 'bg-bg-brand'),
      )}
    >
      {author.nickname ? Array.from(author.nickname)[0] : '?'}
    </span>
  );
};
