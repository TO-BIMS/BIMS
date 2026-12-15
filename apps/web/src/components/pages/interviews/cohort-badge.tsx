import { cn } from '@repo/ui';

// 'FE 16'처럼 과정 code로 색을 고른다. Figma 토큰이 있는 트랙만 색을 주고 나머지는 기본색
const TRACK_BADGE_CLASSES: { prefix: string; className: string }[] = [
  { prefix: 'FE', className: 'bg-track-fe-soft' },
  { prefix: 'BE', className: 'bg-track-be-soft' },
  { prefix: 'AI', className: 'bg-track-ai-soft' },
];

const getBadgeClass = (badge: string) => {
  const track = TRACK_BADGE_CLASSES.find(({ prefix }) => badge.startsWith(prefix));
  return track?.className ?? 'bg-bg-subtle';
};

/** 인터뷰 기수 뱃지 (09번 "카드 뱃지") */
export const CohortBadge = ({ badge }: { badge: string }) => (
  <span
    className={cn(
      'inline-flex h-24 items-center rounded-sm px-8 text-12 leading-[16px] font-bold whitespace-nowrap text-text-primary',
      getBadgeClass(badge),
    )}
  >
    {badge}
  </span>
);
