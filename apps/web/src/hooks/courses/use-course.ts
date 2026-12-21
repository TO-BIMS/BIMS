import { useQuery } from '@tanstack/react-query';

import { courseDetailQueryOptions } from '@/lib/query/query-options/courses';

export const useCourse = (slug: string) => useQuery(courseDetailQueryOptions(slug));
