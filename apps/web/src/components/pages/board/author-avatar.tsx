import { cn } from '@repo/ui';

import type { BoardAuthor } from '@/lib/schema/board';

/** 기수 트랙별 아바타 색. FE·BE·AI는 디자인 토큰, 나머지는 디자인이 없어 기존 계열 색 */
const TRACK_AVATAR_CLASSES = [
  { prefix: 'FE', className: 'bg-track-fe' },
  { prefix: 'BE', className: 'bg-track-be' },
  { prefix: 'AI', className: 'bg-track-ai' },
  { prefix: 'DATA', className: 'bg-violet-300' },
  { prefix: 'UX', className: 'bg-pink-300' },
  { prefix: 'DESIGN', className: 'bg-pink-300' },
  { prefix: 'PM', className: 'bg-amber-300' },
  { prefix: 'CLOUD', className: 'bg-sky-300' },
];

const getAvatarClass = (badge = '') => {
  const normalized = badge.trim().toUpperCase();
  const track = TRACK_AVATAR_CLASSES.find(({ prefix }) => normalized.startsWith(prefix));
  return track?.className ?? 'bg-bg-brand';
};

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
        isWithdrawn ? 'bg-base-150' : getAvatarClass(author.badges[0]),
      )}
    >
      {initial}
    </span>
  );
};
