'use client';

import { ErrorState } from '@/components/ui';
import { useSystemBlock } from '@/hooks/dashboard';
import { formatKstMonthDayTime } from '@/lib/utils/date';

import { BlockLoading } from './block-loading';
import { CardLinkButton } from './card-link-button';
import { DashboardCard } from './dashboard-card';

export const SystemBlock = () => {
  const { data, isPending, isError, error, refetch } = useSystemBlock();

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
    if (data.logs.length === 0) {
      return <p className="text-14 text-text-secondary">감사 로그가 없습니다.</p>;
    }

    return (
      <ul className="flex flex-col gap-12">
        {data.logs.map((log) => (
          <li key={log.id} className="flex gap-12 text-14">
            <span className="w-80 shrink-0 text-12 leading-[20px] text-text-secondary">
              {formatKstMonthDayTime(log.createdAt)}
            </span>
            <span className="text-text-body">
              <span className="font-bold text-text-primary">{log.actor.name}</span> · {log.summary}
            </span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <DashboardCard
      title="최근 감사 로그"
      action={<CardLinkButton label="감사 로그 이동" href="/audit-logs" />}
    >
      {renderContent()}
    </DashboardCard>
  );
};
