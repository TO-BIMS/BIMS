'use client';

import { Select } from '@repo/ui';
import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';

import { useCohorts } from '@/hooks/cohorts';
import { toCohortOptions, toCourseOptions } from '@/lib/utils/cohorts';

// 빈 값은 회색 placeholder로 보여서, "주요 일정"은 고른 값처럼 보이게 따로 둔다
const MAIN_OPTION = { value: 'MAIN', label: '주요 일정' };

type CalendarFiltersProps = { courseId: string; cohortId: string };

/** 과정 → 기수. 과정이 빈 값이면 주요 일정이고, 고른 값은 주소에 둔다 */
export const CalendarFilters = (query: CalendarFiltersProps) => {
  const router = useRouter();
  // 주소가 바뀌기를 기다리는 동안에도 고른 값을 바로 보여 준다
  const [{ courseId, cohortId }, setQuery] = useOptimistic(query);
  // 04번: 기수 목록 한 번으로 과정을 묶고, 고른 과정의 모든 기수를 개강일 내림차순으로 보여 준다
  const { data: cohorts = [] } = useCohorts();

  const changeQuery = (next: CalendarFiltersProps) =>
    startTransition(() => {
      setQuery(next);
      router.push(`/calendar?${new URLSearchParams(next)}`);
    });

  return (
    <>
      <div className="w-220">
        <Select
          size="xs"
          label="과정"
          options={[MAIN_OPTION, ...toCourseOptions(cohorts)]}
          value={courseId || 'MAIN'}
          onChange={(value) =>
            changeQuery({ courseId: value === 'MAIN' ? '' : value, cohortId: '' })
          }
        />
      </div>
      <div className="w-220">
        <Select
          size="xs"
          label="기수"
          placeholder="기수 선택"
          options={toCohortOptions(cohorts, courseId)}
          value={cohortId}
          onChange={(value) => changeQuery({ courseId, cohortId: value })}
          disabled={courseId === ''}
        />
      </div>
    </>
  );
};
