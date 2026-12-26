import { useQuery } from '@tanstack/react-query';

import { courseListQueryOptions } from '@/lib/query/query-options/courses';

export const useCourses = () => useQuery(courseListQueryOptions());
