import { queryOptions } from '@tanstack/react-query';

import { getStudent, getStudentAttendance, getStudents } from '@/api/students';
import { studentKeys } from '@/lib/query/query-key';
import type { StudentListQuery } from '@/lib/schema/students';

export const studentListQueryOptions = (query: StudentListQuery) =>
  queryOptions({ queryKey: studentKeys.list(query), queryFn: () => getStudents(query) });

export const studentDetailQueryOptions = (id: string) =>
  queryOptions({ queryKey: studentKeys.detail(id), queryFn: () => getStudent(id) });

export const studentAttendanceQueryOptions = (id: string, page: number) =>
  queryOptions({
    queryKey: studentKeys.attendance(id, page),
    queryFn: () => getStudentAttendance(id, page),
  });
