'use client';

import { Select } from '@repo/ui';
import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';

import { useCohorts } from '@/hooks/cohorts';
import { UNCONFIRMED_REASON_LABELS } from '@/lib/constants';
import { toCohortOptions, toCourseOptions } from '@/lib/utils/cohorts';

const REASON_OPTIONS = Object.entries(UNCONFIRMED_REASON_LABELS).map(([value, label]) => ({
  value,
  label,
}));

type UnconfirmedFiltersProps = { courseId: string; cohortId: string; reason: string };

/** 과정 → 기수 → 미확인 사유. 빈 값은 "모두"이고, 고른 값은 주소에 둔다 */
export const UnconfirmedFilters = (query: UnconfirmedFiltersProps) => {
  const router = useRouter();
  // 주소가 바뀌기를 기다리는 동안에도 고른 값을 바로 보여 준다
  const [{ courseId, cohortId, reason }, setQuery] = useOptimistic(query);
  const { data: cohorts = [] } = useCohorts();

  const changeQuery = (next: UnconfirmedFiltersProps) =>
    startTransition(() => {
      setQuery(next);
      const params = new URLSearchParams();
      for (const [name, value] of Object.entries(next)) {
        if (value) params.set(name, value);
      }
      router.push(`/attendance/unconfirmed?${params}`);
    });

  return (
    <section aria-label="조회 조건" className="flex items-end gap-12">
      <div className="w-160">
        <Select
          size="xs"
          label="과정"
          placeholder="모든 과정"
          options={toCourseOptions(cohorts)}
          value={courseId}
          onChange={(value) => changeQuery({ courseId: value, cohortId: '', reason })}
        />
      </div>
      <div className="w-208">
        <Select
          size="xs"
          label="기수"
          placeholder="모든 기수"
          options={toCohortOptions(cohorts, courseId)}
          value={cohortId}
          onChange={(value) => changeQuery({ courseId, cohortId: value, reason })}
          disabled={courseId === ''}
        />
      </div>
      <div className="w-160">
        <Select
          size="xs"
          label="미확인 사유"
          placeholder="전체"
          options={REASON_OPTIONS}
          value={reason}
          onChange={(value) => changeQuery({ courseId, cohortId, reason: value })}
        />
      </div>
    </section>
  );
};
