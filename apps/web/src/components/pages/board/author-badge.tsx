import { cn } from '@repo/ui';

import type { AuthorTag } from '@/types';

/**
 * 작성자 태그. 기수 태그는 'FE 16기'처럼 트랙 접두사로 색을 고른다.
 * 새 트랙이 생기면 BADGE_STYLES에 한 줄 추가한다. 알 수 없는 트랙은 회색.
 */
const BADGE_STYLES: { prefix: string; className: string }[] = [
  { prefix: 'FE', className: 'bg-blue-50 text-blue-700 ring-blue-200' },
  { prefix: 'BE', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  { prefix: 'AI', className: 'bg-violet-50 text-violet-700 ring-violet-200' },
  { prefix: 'DATA', className: 'bg-violet-50 text-violet-700 ring-violet-200' },
  { prefix: 'UX', className: 'bg-pink-50 text-pink-700 ring-pink-200' },
  { prefix: 'DESIGN', className: 'bg-pink-50 text-pink-700 ring-pink-200' },
  { prefix: 'PM', className: 'bg-amber-50 text-amber-700 ring-amber-200' },
  { prefix: 'CLOUD', className: 'bg-sky-50 text-sky-700 ring-sky-200' },
];

const DEFAULT_STYLE = 'bg-neutral-50 text-neutral-600 ring-neutral-200';

const getBadgeStyle = (badge: string) => {
  const normalized = badge.trim().toUpperCase();
  return (
    BADGE_STYLES.find(({ prefix }) => normalized.startsWith(prefix))?.className ?? DEFAULT_STYLE
  );
};

/** 기수가 아닌 태그의 모양 */
const KIND_STYLES: Record<Exclude<AuthorTag['kind'], 'cohort'>, string> = {
  member: 'bg-neutral-50 text-neutral-600 ring-neutral-200',
  banned: 'bg-red-50 text-red-700 ring-red-200',
  withdrawn: 'bg-neutral-100 text-neutral-400 ring-neutral-200',
};

export const AuthorBadge = ({ tag }: { tag: AuthorTag }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-8 py-2 text-12 leading-[16px] font-semibold whitespace-nowrap ring-1 ring-inset',
      tag.kind === 'cohort' ? getBadgeStyle(tag.label) : KIND_STYLES[tag.kind],
    )}
  >
    {tag.label}
  </span>
);
