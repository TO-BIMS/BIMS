import { useQuery } from '@tanstack/react-query';

import { cohortPageQueryOptions } from '@/lib/query/query-options/courses';

export const useCohortPage = (slug: string, cohortNo: number) =>
  useQuery(cohortPageQueryOptions(slug, cohortNo));
