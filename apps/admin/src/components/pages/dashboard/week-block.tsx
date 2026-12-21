'use client';

import type { IsoDate } from '@repo/db/schemas';

import { ErrorState } from '@/components/ui';
import { useWeekBlock } from '@/hooks/dashboard';
import { formatMonthDayWithWeekday } from '@/lib/utils/date';

import { BlockLoading } from './block-loading';
import { CardLinkButton } from './card-link-button';
import { DashboardCard } from './dashboard-card';
import { WeekItemRow } from './week-item-row';

export const WeekBlock = ({ today }: { today: IsoDate }) => {
  const { data, isPending, isError, error, refetch } = useWeekBlock();

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

    return (
      <>
        <p className="-mt-12 mb-12 text-12 text-text-secondary">
          이번 주 · {formatMonthDayWithWeekday(data.from)} ~ {formatMonthDayWithWeekday(data.to)}
        </p>
        {data.items.length === 0 ? (
          <p className="text-14 text-text-secondary">이번 주 주요 일정이 없습니다.</p>
        ) : (
          <ul className="flex flex-col gap-12">
            {data.items.map((item, index) => (
              <WeekItemRow
                // 같은 날 같은 제목의 일정(연차 등)이 둘일 수 있어 순서를 붙인다
                key={`${index}-${item.date}-${item.title}`}
                item={item}
                isToday={item.date === today}
              />
            ))}
          </ul>
        )}
      </>
    );
  };

  return (
    <DashboardCard title="주요 일정" action={<CardLinkButton label="캘린더 이동" />}>
      {renderContent()}
    </DashboardCard>
  );
};
