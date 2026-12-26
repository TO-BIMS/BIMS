'use client';

import type { IsoDate } from '@repo/db/schemas';
import { EmptyState } from '@repo/ui';

import { ErrorState } from '@/components/ui';
import { useAttendanceOptions } from '@/hooks/attendance';
import { useCohorts } from '@/hooks/cohorts';
import { pickSchedule } from '@/lib/utils/attendance';

import { AttendanceBoard } from './attendance-board';
import { AttendanceLoading } from './attendance-loading';

type AttendanceResultProps = {
  cohortId: string;
  date: IsoDate;
  scheduleId: string;
  today: IsoDate;
};

/** 고른 조건의 결과. 수업이 없으면 표 대신 안내를 보여 준다 */
export const AttendanceResult = ({ cohortId, date, scheduleId, today }: AttendanceResultProps) => {
  const cohorts = useCohorts();
  const options = useAttendanceOptions(cohortId, date);

  const renderContent = () => {
    if (cohorts.isLoadingError) {
      return <ErrorState message={cohorts.error.message} onRetry={() => cohorts.refetch()} />;
    }
    if (cohortId === '') return <EmptyState title="과정과 기수를 선택해 주세요." />;
    if (options.isPending) return <AttendanceLoading />;
    if (options.isLoadingError) {
      return <ErrorState message={options.error.message} onRetry={() => options.refetch()} />;
    }

    const schedule = pickSchedule(options.data.schedules, scheduleId);
    if (!schedule) {
      return (
        <EmptyState
          title="이 날짜에는 수업이 없습니다."
          description="수업이 있는 날짜를 고르면 출결 현황을 볼 수 있습니다."
        />
      );
    }
    if (schedule.canceledAt) return <EmptyState title="휴강한 수업입니다." />;
    // 수업이 바뀌면 열린 모달 같은 화면 상태를 새로 시작한다
    return (
      <AttendanceBoard
        key={schedule.id}
        scheduleId={schedule.id}
        date={date}
        isToday={date === today}
      />
    );
  };

  return <section aria-label="출결 결과">{renderContent()}</section>;
};
