'use client';

import { notFound } from 'next/navigation';

import { isNotFoundError } from '@/api/core';
import { ErrorState } from '@/components/ui';
import { useCohortPage, useCourse } from '@/hooks/courses';

import { CohortBar } from './cohort-bar';
import { templates } from './templates';

type CohortDetailProps = { slug: string; cohortNo: number };

/** WEB-02 기수 상세. 첫 데이터는 page가 서버에서 채운다 */
export const CohortDetail = ({ slug, cohortNo }: CohortDetailProps) => {
  const { data: cohort, error, refetch } = useCohortPage(slug, cohortNo);
  const { data: course } = useCourse(slug);

  if (!cohort) {
    if (!error) return null;
    if (isNotFoundError(error)) notFound();
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  const Template = templates[cohort.course.templateKey];

  return (
    // 구역마다 화면 끝까지 칠하므로 layout main의 여백만큼 밖으로 뺀다
    <div className="-mx-16 -my-60 md:-mx-20 md:-my-80">
      <CohortBar cohort={cohort} cohorts={course?.cohorts ?? []} />
      <Template {...cohort} />
    </div>
  );
};
