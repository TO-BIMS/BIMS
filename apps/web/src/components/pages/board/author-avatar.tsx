import { cn } from '@repo/ui';

import { ProfileImage } from '@/components/ui';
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
 * 작성자 프로필 원. 이미지가 없으면 닉네임 첫 글자를 그린다.
 * 글자 원의 색은 첫 기수 뱃지의 트랙 색, 탈퇴한 사용자는 회색 "?". 이름이 바로 옆에 있어 읽기 도구에서는 건너뛴다.
 */
export const AuthorAvatar = ({ author }: { author: BoardAuthor }) => {
  if (author.nickname && author.image) {
    return (
      <ProfileImage nickname={author.nickname} image={author.image} className="size-32 shrink-0" />
    );
  }

  const isWithdrawn = author.withdrawn || author.nickname === null;
  const initial = isWithdrawn ? '?' : (Array.from(author.nickname ?? '')[0] ?? '?');

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-32 shrink-0 items-center justify-center rounded-full text-13 leading-[16px] font-bold text-text-primary',
        isWithdrawn ? 'bg-bg-page' : getAvatarClass(author.badges[0]),
      )}
    >
      {initial}
    </span>
  );
};
