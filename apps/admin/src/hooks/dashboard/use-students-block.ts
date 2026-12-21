import { useQuery } from '@tanstack/react-query';

import { studentsBlockQueryOptions } from '@/lib/query/query-options/dashboard';

export const useStudentsBlock = () => useQuery(studentsBlockQueryOptions());
