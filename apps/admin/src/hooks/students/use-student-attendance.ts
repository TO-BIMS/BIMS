import { useQuery } from '@tanstack/react-query';

import { studentAttendanceQueryOptions } from '@/lib/query/query-options/students';

export const useStudentAttendance = (id: string, page: number) =>
  useQuery(studentAttendanceQueryOptions(id, page));
