import { cn } from '@repo/ui';

// Tailwind가 클래스 이름을 찾을 수 있게 과정마다 전체 이름을 적는다.
export const COURSE_BG_COLORS: Record<string, string> = {
  FE: 'bg-badge-fe',
  BE: 'bg-badge-be',
  AI: 'bg-badge-ai',
};

type CohortChipProps = { courseCode: string; label: string };

export const CohortChip = ({ courseCode, label }: CohortChipProps) => (
  <span
    className={cn(
      'inline-block shrink-0 rounded-sm px-8 py-2 text-12 font-bold whitespace-nowrap text-text-primary',
      COURSE_BG_COLORS[courseCode] ?? 'bg-base-100',
    )}
  >
    {label}
  </span>
);
