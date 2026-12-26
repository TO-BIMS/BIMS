import { useQuery } from '@tanstack/react-query';

import { studentDetailQueryOptions } from '@/lib/query/query-options/students';

export const useStudent = (id: string) => useQuery(studentDetailQueryOptions(id));
