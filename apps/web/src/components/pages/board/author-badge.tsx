import { cn } from '@repo/ui';

/**
 * 기수 트랙별 색. 'FE 16기'처럼 트랙 접두사로 고른다(docs/specs/10 "기수 뱃지": 뱃지는 기수 한 종류뿐).
 * badge는 뱃지 배경, avatar는 같은 작성자의 아바타 배경. FE·BE는 Figma 디자인 색, 나머지는 디자인이 없어 기존 계열 색.
 * 새 트랙이 생기면 한 줄 추가한다. 알 수 없는 트랙·뱃지 없음은 DEFAULT_TRACK_STYLE.
 */
// 공용 색 토큰이 아직 없어 디자인 hex를 그대로 쓴다. 토큰이 생기면 바꾼다
const TRACK_STYLES: { prefix: string; badge: string; avatar: string }[] = [
  { prefix: 'FE', badge: 'bg-track-fe-soft', avatar: 'bg-track-fe' },
  { prefix: 'BE', badge: 'bg-track-be-soft', avatar: 'bg-track-be' },
  { prefix: 'AI', badge: 'bg-violet-100', avatar: 'bg-violet-300' },
  { prefix: 'DATA', badge: 'bg-violet-100', avatar: 'bg-violet-300' },
  { prefix: 'UX', badge: 'bg-pink-100', avatar: 'bg-pink-300' },
  { prefix: 'DESIGN', badge: 'bg-pink-100', avatar: 'bg-pink-300' },
  { prefix: 'PM', badge: 'bg-amber-100', avatar: 'bg-amber-300' },
  { prefix: 'CLOUD', badge: 'bg-sky-100', avatar: 'bg-sky-300' },
];

const DEFAULT_TRACK_STYLE = { badge: 'bg-base-100', avatar: 'bg-bg-brand' };

export const getTrackStyle = (badge: string | undefined) => {
  if (!badge) return DEFAULT_TRACK_STYLE;
  const normalized = badge.trim().toUpperCase();
  return TRACK_STYLES.find(({ prefix }) => normalized.startsWith(prefix)) ?? DEFAULT_TRACK_STYLE;
};

export const AuthorBadge = ({ badge }: { badge: string }) => (
  <span
    className={cn(
      'inline-flex h-24 items-center rounded-[4px] px-8 text-12 leading-[16px] font-bold whitespace-nowrap text-text-primary',
      getTrackStyle(badge).badge,
    )}
  >
    {badge}
  </span>
);
