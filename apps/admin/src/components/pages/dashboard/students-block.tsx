'use client';

import { ErrorState } from '@/components/ui';
import { useStudentsBlock } from '@/hooks/dashboard';

import { BlockLoading } from './block-loading';
import { CardLinkButton } from './card-link-button';
import { DashboardCard } from './dashboard-card';
import { StudentStat } from './student-stat';

export const StudentsBlock = () => {
  const { data, isPending, isError, error, refetch } = useStudentsBlock();

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

    return (
      <dl className="grid grid-cols-2 gap-12">
        <StudentStat label="재적" value={data.enrolled} />
        <StudentStat label="휴학" value={data.onLeave} />
        <StudentStat
          label="하차"
          value={data.dropped}
          note={data.dropoutRate !== null ? `하차율 ${data.dropoutRate}%` : undefined}
        />
        <StudentStat label="수료" value={data.completed} />
      </dl>
    );
  };

  return (
    <DashboardCard title="수강생 현황" action={<CardLinkButton label="수강생 목록 이동" />}>
      {renderContent()}
    </DashboardCard>
  );
};
