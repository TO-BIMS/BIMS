'use client';

import type { IsoDate } from '@repo/db/schemas';
import { DateInput, Select } from '@repo/ui';
import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';

import { AttendanceRefreshStatus } from './attendance-refresh-status';
import { SAMPLE_CANCELED_DATE, SAMPLE_NO_CLASS_DATE } from './attendance-samples';

// 시안(ADM-11) 예시 값. JavaScript 단계에서 GET /api/cohorts 응답으로 바꾼다.
const COURSES = [{ value: 'FE', label: '프론트엔드' }];
const COHORTS = [{ value: 'FE 16기', label: 'FE 16기 (진행 중)' }];

type AttendanceFiltersProps = {
  courseId: string;
  cohortId: string;
  date: IsoDate;
  today: IsoDate;
};

/** 과정 → 기수 → 날짜 선택 상자. 고른 값은 주소에 둔다 */
export const AttendanceFilters = ({ today, ...query }: AttendanceFiltersProps) => {
  const router = useRouter();
  // 주소가 바뀌기를 기다리는 동안에도 고른 값을 바로 보여 준다
  const [{ courseId, cohortId, date }, setQuery] = useOptimistic(query);

  const changeQuery = (next: typeof query) =>
    startTransition(() => {
      setQuery(next);
      router.push(`/attendance?${new URLSearchParams(next)}`);
    });

  const renderStatus = () => {
    if (cohortId === '') return null;
    if (date === SAMPLE_NO_CLASS_DATE || date === SAMPLE_CANCELED_DATE) return '수업 없는 날';
    if (date !== today) return '지난 날짜 · 자동 갱신 안 함';
    return <AttendanceRefreshStatus />;
  };

  return (
    <section aria-label="조회 조건" className="flex items-end gap-12">
      <div className="w-160">
        <Select
          size="xs"
          label="과정"
          placeholder="과정 선택"
          options={COURSES}
          value={courseId}
          onChange={(value) => changeQuery({ courseId: value, cohortId: '', date })}
        />
      </div>
      <div className="w-208">
        <Select
          size="xs"
          label="기수"
          placeholder="기수 선택"
          options={COHORTS}
          value={cohortId}
          onChange={(value) => changeQuery({ courseId, cohortId: value, date })}
          disabled={courseId === ''}
        />
      </div>
      <div className="w-160">
        <DateInput
          size="xs"
          label="날짜"
          max={today}
          value={date}
          // 날짜를 지우면 오늘로 돌아간다
          onChange={(value) => changeQuery({ courseId, cohortId, date: value || today })}
          disabled={cohortId === ''}
        />
      </div>
      <div className="ml-auto flex h-42 items-center text-14 font-bold text-text-secondary">
        {renderStatus()}
      </div>
    </section>
  );
};
