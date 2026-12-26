'use client';

import type { IsoDate } from '@repo/db/schemas';
import { DateInput, Select } from '@repo/ui';
import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';

import { useAttendanceOptions } from '@/hooks/attendance';
import { useCohorts } from '@/hooks/cohorts';
import { pickSchedule } from '@/lib/utils/attendance';
import { toCohortOptions, toCourseOptions } from '@/lib/utils/cohorts';
import { formatKstTime } from '@/lib/utils/date';

import { AttendanceRefreshStatus } from './attendance-refresh-status';

type AttendanceFiltersProps = {
  courseId: string;
  cohortId: string;
  date: IsoDate;
  /** 빈 값이면 그날의 기본 수업 */
  scheduleId: string;
  today: IsoDate;
};

/** 과정 → 기수 → 날짜(→ 수업) 선택 상자. 고른 값은 주소에 둔다 */
export const AttendanceFilters = ({ today, ...query }: AttendanceFiltersProps) => {
  const router = useRouter();
  // 주소가 바뀌기를 기다리는 동안에도 고른 값을 바로 보여 준다
  const [{ courseId, cohortId, date, scheduleId }, setQuery] = useOptimistic(query);
  const { data: cohorts = [] } = useCohorts();
  const { data: options } = useAttendanceOptions(query.cohortId, query.date);
  const schedules = options?.schedules ?? [];

  const changeQuery = (next: typeof query) =>
    startTransition(() => {
      setQuery(next);
      router.push(`/attendance?${new URLSearchParams(next)}`);
    });

  const renderStatus = () => {
    if (!options) return null;
    const schedule = pickSchedule(schedules, query.scheduleId);
    if (!schedule || schedule.canceledAt) return '수업 없는 날';
    if (query.date !== today) return '지난 날짜 · 자동 갱신 안 함';
    return <AttendanceRefreshStatus scheduleId={schedule.id} />;
  };

  return (
    <section aria-label="조회 조건" className="flex items-end gap-12">
      <div className="w-160">
        <Select
          size="xs"
          label="과정"
          placeholder="과정 선택"
          options={toCourseOptions(cohorts)}
          value={courseId}
          onChange={(value) => changeQuery({ courseId: value, cohortId: '', date, scheduleId: '' })}
        />
      </div>
      <div className="w-208">
        <Select
          size="xs"
          label="기수"
          placeholder="기수 선택"
          options={toCohortOptions(cohorts, courseId)}
          value={cohortId}
          onChange={(value) => changeQuery({ courseId, cohortId: value, date, scheduleId: '' })}
          disabled={courseId === ''}
        />
      </div>
      <div className="w-160">
        <DateInput
          size="xs"
          label="날짜"
          max={today}
          value={date}
          // 날짜를 지우거나 미래를 직접 입력하면 오늘로 돌아간다
          onChange={(value) =>
            changeQuery({
              courseId,
              cohortId,
              date: value === '' || value > today ? today : value,
              scheduleId: '',
            })
          }
          disabled={cohortId === ''}
        />
      </div>
      {schedules.length > 1 && (
        <div className="w-240">
          <Select
            size="xs"
            label="수업"
            options={schedules.map((item) => ({
              value: item.id,
              label: `${formatKstTime(item.startAt)} ~ ${formatKstTime(item.endAt)} ${item.title}`,
            }))}
            value={pickSchedule(schedules, scheduleId)?.id ?? ''}
            onChange={(value) => changeQuery({ courseId, cohortId, date, scheduleId: value })}
          />
        </div>
      )}
      <div className="ml-auto flex h-42 items-center text-14 font-bold text-text-secondary">
        {renderStatus()}
      </div>
    </section>
  );
};
