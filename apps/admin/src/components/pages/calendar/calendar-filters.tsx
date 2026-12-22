'use client';

import { Select } from '@repo/ui';
import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';

// 시안(ADM-06) 예시 값. JavaScript 단계에서 GET /api/cohorts 응답으로 바꾼다.
const COURSE_OPTIONS = [
  // 빈 값은 회색 placeholder로 보여서, "주요 일정"은 고른 값처럼 보이게 따로 둔다
  { value: 'MAIN', label: '주요 일정' },
  { value: 'FE', label: '프론트엔드' },
  { value: 'BE', label: '백엔드' },
];
const COHORT_OPTIONS = [{ value: 'FE 16기', label: 'FE 16기' }];

type CalendarFiltersProps = { courseId: string; cohortId: string };

/** 과정 → 기수. 과정이 빈 값이면 주요 일정이고, 고른 값은 주소에 둔다 */
export const CalendarFilters = (query: CalendarFiltersProps) => {
  const router = useRouter();
  // 주소가 바뀌기를 기다리는 동안에도 고른 값을 바로 보여 준다
  const [{ courseId, cohortId }, setQuery] = useOptimistic(query);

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
          options={COURSE_OPTIONS}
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
          options={COHORT_OPTIONS}
          value={cohortId}
          onChange={(value) => changeQuery({ courseId, cohortId: value })}
          disabled={courseId === ''}
        />
      </div>
    </>
  );
};
