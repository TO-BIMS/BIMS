import { queryOptions } from '@tanstack/react-query';

import { getCourses } from '@/api/courses';
import { courseKeys } from '@/lib/query/query-key';

export const courseListQueryOptions = () =>
  queryOptions({
    queryKey: courseKeys.list(),
    queryFn: getCourses,
  });
