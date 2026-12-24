'use client';

import { COHORT_STATUSES } from '@repo/db/constants';
import { EmptyState, Select } from '@repo/ui';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ErrorState } from '@/components/ui';
import { useCohorts } from '@/hooks/cohorts';
import { COHORT_STATUS_SHORT_LABELS } from '@/lib/constants';
import { toCourseOptions } from '@/lib/utils/cohorts';

import { CohortCreatedNotice } from './cohort-created-notice';
import { CohortTable } from './cohort-table';

const STATUS_OPTIONS = COHORT_STATUSES.map((value) => ({
  value,
  label: COHORT_STATUS_SHORT_LABELS[value],
}));

type CohortsViewProps = { canEdit: boolean; isSuperAdmin: boolean; webUrl?: string };

export const CohortsView = ({ canEdit, isSuperAdmin, webUrl }: CohortsViewProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useCohorts();
  // 등록 화면이 주소로 넘긴 새 기수. 안내는 한 번만 보이면 되므로 주소에서는 바로 지운다
  const [createdId, setCreatedId] = useState(searchParams.get('created'));
  useEffect(() => {
    if (createdId) window.history.replaceState(null, '', '/cohorts');
  }, [createdId]);

  if (isPending) return <p className="text-15 text-text-secondary">기수를 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const courseOptions = toCourseOptions(data);
  // 주소의 값이 선택지에 없으면 그 조건은 무시한다 (2026-12-24 PM 결정)
  const courseId = courseOptions.find(({ value }) => value === searchParams.get('courseId'))?.value;
  const status = COHORT_STATUSES.find((value) => value === searchParams.get('status'));
  const cohorts = data.filter(
    (cohort) =>
      (!courseId || cohort.courseId === courseId) && (!status || cohort.status === status),
  );
  const createdCohort = data.find((cohort) => cohort.id === createdId);

  const changeFilter = (name: 'courseId' | 'status', value: string) => {
    setCreatedId(null);
    const params = new URLSearchParams();
    if (courseId) params.set('courseId', courseId);
    if (status) params.set('status', status);
    if (value) params.set(name, value);
    else params.delete(name);
    router.push(`/cohorts?${params}`);
  };

  return (
    <div className="flex flex-col gap-24">
      <div role="status" className="empty:hidden">
        {createdCohort && <CohortCreatedNotice cohort={createdCohort} webUrl={webUrl} />}
      </div>
      <div className="flex gap-16">
        <div className="w-220">
          <Select
            label="과정"
            size="xs"
            placeholder="전체"
            options={courseOptions}
            value={courseId ?? ''}
            onChange={(value) => changeFilter('courseId', value)}
          />
        </div>
        <div className="w-160">
          <Select
            label="운영 상태"
            size="xs"
            placeholder="전체"
            options={STATUS_OPTIONS}
            value={status ?? ''}
            onChange={(value) => changeFilter('status', value)}
          />
        </div>
      </div>
      {cohorts.length > 0 ? (
        <CohortTable cohorts={cohorts} canEdit={canEdit} isSuperAdmin={isSuperAdmin} />
      ) : (
        <EmptyState
          title={data.length === 0 ? '등록된 기수가 없습니다.' : '조건에 맞는 기수가 없습니다.'}
        />
      )}
    </div>
  );
};
