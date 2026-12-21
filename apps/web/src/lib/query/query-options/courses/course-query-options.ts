import { queryOptions } from '@tanstack/react-query';

import { getCohortPage, getCourse, getCourses } from '@/api/courses';
import { courseKeys } from '@/lib/query/query-key';

export const courseListQueryOptions = () =>
  queryOptions({
    queryKey: courseKeys.list(),
    queryFn: getCourses,
  });

export const courseDetailQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: courseKeys.detail(slug),
    queryFn: () => getCourse(slug),
  });

export const cohortPageQueryOptions = (slug: string, cohortNo: number) =>
  queryOptions({
    queryKey: courseKeys.cohort(slug, cohortNo),
    queryFn: () => getCohortPage(slug, cohortNo),
  });
