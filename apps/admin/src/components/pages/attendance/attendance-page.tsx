'use client';

import type { IsoDate } from '@repo/db/schemas';
import { EmptyState } from '@repo/ui';
import { useState } from 'react';

import { ErrorState } from '@/components/ui';
import { useAttendanceOptions } from '@/hooks/attendance';
import { useCohorts } from '@/hooks/cohorts';

import { AttendanceFilters } from './attendance-filters';
import { AttendanceHeader } from './attendance-header';
import { AttendanceLoading } from './attendance-loading';
import { AttendanceRefreshStatus } from './attendance-refresh-status';
import { AttendanceResult } from './attendance-result';

export const AttendancePage = ({ today }: { today: IsoDate }) => {
  const [selected, setSelected] = useState<{ courseId: string; cohortId: string } | null>(null);
  const [date, setDate] = useState(today);
  const [scheduleId, setScheduleId] = useState('');

  const cohortsQuery = useCohorts();
  const cohorts = cohortsQuery.data ?? [];
  // 응답이 개강일 내림차순이라 첫 진행 중 기수가 가장 늦게 개강한 기수다
  const latest = cohorts.find((cohort) => cohort.status === 'IN_PROGRESS');
  const courseId = selected?.courseId ?? latest?.courseId ?? '';
  const cohortId = selected?.cohortId ?? latest?.id ?? '';

  const optionsQuery = useAttendanceOptions(cohortId, date);
  const schedules = optionsQuery.data?.schedules ?? [];
  const schedule =
    schedules.find((item) => item.id === scheduleId) ??
    schedules.find((item) => item.canceledAt === null) ??
    schedules[0];
  const isToday = date === today;

  const renderStatus = () => {
    if (!optionsQuery.isSuccess) return null;
    if (!schedule || schedule.canceledAt) return '수업 없는 날';
    if (!isToday) return '지난 날짜 · 자동 갱신 안 함';
    return <AttendanceRefreshStatus scheduleId={schedule.id} />;
  };

  const renderContent = () => {
    if (cohortsQuery.isPending) return <AttendanceLoading />;
    if (cohortsQuery.isError) {
      return (
        <ErrorState message={cohortsQuery.error.message} onRetry={() => cohortsQuery.refetch()} />
      );
    }
    if (cohortId === '') return <EmptyState title="과정과 기수를 선택해 주세요." />;
    if (optionsQuery.isPending) return <AttendanceLoading />;
    if (optionsQuery.isError) {
      return (
        <ErrorState message={optionsQuery.error.message} onRetry={() => optionsQuery.refetch()} />
      );
    }
    if (!schedule) {
      return (
        <EmptyState
          title="이 날짜에는 수업이 없습니다."
          description="수업이 있는 날짜를 고르면 출결 현황을 볼 수 있어요."
        />
      );
    }
    if (schedule.canceledAt) return <EmptyState title="휴강한 수업입니다." />;
    // 수업이 바뀌면 열린 모달 같은 화면 상태를 새로 시작한다
    return (
      <AttendanceResult key={schedule.id} scheduleId={schedule.id} date={date} isToday={isToday} />
    );
  };

  return (
    // 배경을 화면 끝까지 칠하려고 layout main의 여백만큼 밖으로 뺀다
    <div className="-mx-32 -my-40 flex min-h-screen flex-col gap-24 bg-bg-page px-32 py-40">
      <AttendanceHeader />

      <div className="flex items-end gap-12">
        <AttendanceFilters
          cohorts={cohorts}
          courseId={courseId}
          cohortId={cohortId}
          date={date}
          today={today}
          schedules={schedules}
          scheduleId={schedule?.id ?? ''}
          onCohortChange={(nextCourseId, nextCohortId) =>
            setSelected({ courseId: nextCourseId, cohortId: nextCohortId })
          }
          onDateChange={setDate}
          onScheduleChange={setScheduleId}
        />
        <div className="ml-auto flex h-42 items-center text-14 font-bold text-text-secondary">
          {renderStatus()}
        </div>
      </div>

      {renderContent()}

      <p className="text-13 leading-[18px] text-text-secondary">
        시간은 한국 시간, 판정은 서버 시각 기준이에요. 수강생 이름만 표시하고 다른 개인정보는 보여
        주지 않아요.
      </p>
    </div>
  );
};
