import type { IsoDate } from '@repo/db/schemas';

import { DashboardCard, WeekItemRow } from '@/components/ui';
import type { WeekItem } from '@/lib/schema/dashboard';
import { formatMonthDayWithWeekday, getWeekRange } from '@/lib/utils/date';

type WeekScheduleCardProps = { items: WeekItem[]; today: IsoDate; className?: string };

export const WeekScheduleCard = ({ items, today, className }: WeekScheduleCardProps) => {
  const { from, to } = getWeekRange(today);

  return (
    <DashboardCard title="이번 주 일정" className={className}>
      <p className="-mt-12 mb-12 text-12 text-text-secondary">
        이번 주 · {formatMonthDayWithWeekday(from)} ~ {formatMonthDayWithWeekday(to)}
      </p>
      {items.length === 0 ? (
        <p className="text-14 text-text-secondary">이번 주 주요 일정이 없습니다.</p>
      ) : (
        <ul className="flex flex-col gap-12">
          {items.map((item, index) => (
            <WeekItemRow
              // 같은 날 같은 제목의 일정이 둘일 수 있어 순서를 붙인다
              key={`${index}-${item.date}-${item.title}`}
              item={item}
              isToday={item.date === today}
              showCohort={false}
            />
          ))}
        </ul>
      )}
    </DashboardCard>
  );
};
