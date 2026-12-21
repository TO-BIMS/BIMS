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
    <>
      <CohortBar cohort={cohort} cohorts={course?.cohorts ?? []} />
      <Template {...cohort} />
    </>
  );
};
