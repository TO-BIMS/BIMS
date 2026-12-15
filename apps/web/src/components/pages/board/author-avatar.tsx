import { cn } from '@repo/ui';

import type { BoardAuthor } from '@/lib/schema/board';

import { getTrackStyle } from './author-badge';

/**
 * 닉네임 첫 글자 원형 아바타(작성자 정보에 프로필 이미지가 없어 글자로 그린다).
 * 색은 첫 기수 뱃지의 트랙 색, 탈퇴한 사용자는 회색 "?". 이름이 바로 옆에 있어 읽기 도구에서는 건너뛴다.
 */
export const AuthorAvatar = ({ author }: { author: BoardAuthor }) => {
  const isWithdrawn = author.withdrawn || author.nickname === null;
  const initial = isWithdrawn ? '?' : (Array.from(author.nickname ?? '')[0] ?? '?');

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-32 shrink-0 items-center justify-center rounded-full text-13 leading-[16px] font-bold text-text-primary',
        isWithdrawn ? 'bg-base-150' : getTrackStyle(author.badges[0]).avatar,
      )}
    >
      {initial}
    </span>
  );
};
