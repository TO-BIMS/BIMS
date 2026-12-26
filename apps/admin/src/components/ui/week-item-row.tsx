import { Badge, cn } from '@repo/ui';

import type { WeekItem } from '@/lib/schema/dashboard';
import { formatMonthDayWithWeekday } from '@/lib/utils/date';

const TYPE_LABELS = {
  CLASS: '수업',
  SPECIAL: '행사',
  PROJECT: '프로젝트',
  HOLIDAY: '휴무',
  LEAVE: '연차·병가',
  RECRUIT: '모집',
  COURSE: '교육',
  TEAM_PROJECT: '팀 프로젝트',
} as const;

type WeekItemRowProps = {
  item: WeekItem;
  isToday: boolean;
  /** 기수 하나만 보는 화면은 기수 뱃지를 뺀다 */
  showCohort?: boolean;
};

export const WeekItemRow = ({ item, isToday, showCohort = true }: WeekItemRowProps) => (
  <li className="flex items-center gap-12 text-14">
    <span className={cn('w-72 shrink-0', isToday ? 'font-bold text-text-link' : 'text-text-body')}>
      {formatMonthDayWithWeekday(item.date)}
    </span>
    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-6">
      <Badge tone="outline">{TYPE_LABELS[item.type]}</Badge>
      <span className="text-text-primary">{item.title}</span>
      {item.canceledAt !== null && <Badge tone="error">휴강</Badge>}
    </span>
    {showCohort && <Badge>{item.cohortBadge ?? '전체'}</Badge>}
  </li>
);
