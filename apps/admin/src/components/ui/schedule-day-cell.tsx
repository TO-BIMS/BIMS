import { cn } from '@repo/ui';

import type { Schedule } from '@/lib/schema/schedules';
import type { CalendarEntry } from '@/lib/utils/schedules';

import { ScheduleItem } from './schedule-item';

// 이보다 많으면 "+N개 더"로 묶는다(담당 팀원 결정)
const MAX_VISIBLE = 2;

type ScheduleDayCellProps = {
  date: string;
  isOutsideMonth: boolean;
  isToday: boolean;
  isSunday: boolean;
  entries: CalendarEntry[];
  onSelect: (schedule: Schedule) => void;
  onMore: () => void;
};

export const ScheduleDayCell = ({
  date,
  isOutsideMonth,
  isToday,
  isSunday,
  entries,
  onSelect,
  onMore,
}: ScheduleDayCellProps) => {
  const day = Number(date.slice(8));
  const isNextMonthStart = isOutsideMonth && day === 1;
  const hiddenCount = entries.length - MAX_VISIBLE;

  return (
    <td
      aria-current={isToday ? 'date' : undefined}
      className={cn(
        'h-168 border-t-1 border-l-1 border-border-divider px-12 py-14 align-top first:border-l-0',
        isToday && 'bg-bg-brand-subtle',
      )}
    >
      <time
        dateTime={date}
        className={cn(
          'mb-8 block text-15 leading-[20px] font-bold text-text-body',
          isSunday && 'text-status-caution-fg',
          isOutsideMonth && 'text-text-disabled',
          isToday && 'text-text-link',
        )}
      >
        {isNextMonthStart && `${Number(date.slice(5, 7))}월 `}
        {day}
        {isToday && <span className="ml-4 text-12">오늘</span>}
      </time>
      <ul className="flex flex-col gap-6">
        {entries.slice(0, MAX_VISIBLE).map((entry) => (
          <li key={entry.schedule.id ?? entry.label}>
            <ScheduleItem
              entry={entry}
              // 서버가 만든 항목(모집·개강·공휴일)은 눌러도 모달을 열지 않는다
              onClick={entry.schedule.id ? () => onSelect(entry.schedule) : undefined}
            />
          </li>
        ))}
        {hiddenCount > 0 && (
          <li>
            <button
              type="button"
              onClick={onMore}
              className="px-8 text-13 leading-[18px] font-bold text-text-secondary hover:underline focus-visible:outline-2 focus-visible:outline-border-brand"
            >
              +{hiddenCount}개 더
            </button>
          </li>
        )}
      </ul>
    </td>
  );
};
