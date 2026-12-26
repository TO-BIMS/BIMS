import { useQuery } from '@tanstack/react-query';

import { studentListQueryOptions } from '@/lib/query/query-options/students';
import type { StudentListQuery } from '@/lib/schema/students';

export const useStudents = (query: StudentListQuery) => useQuery(studentListQueryOptions(query));
