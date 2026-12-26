import type { StudentListQuery } from '@/lib/schema/students';

/** 지금 조건을 유지한 채 하나만 바꾼 수강생 목록 주소. 값이 비면 그 조건을 지운다 */
export const createStudentHref = (
  query: StudentListQuery,
  name: 'cohortId' | 'status' | 'q' | 'page',
  value: string,
) => {
  const params = new URLSearchParams();
  // 조건이 바뀌면 1쪽부터 보므로 page는 옮기지 않는다
  if (query.cohortId) params.set('cohortId', query.cohortId);
  if (query.status) params.set('status', query.status);
  if (query.q) params.set('q', String(query.q));
  if (value) params.set(name, value);
  else params.delete(name);
  return `/students?${params}`;
};

/** 상세 주소. "수강생 목록"이 보던 조건으로 돌아가게 지금 목록의 조건을 list에 담는다 */
export const createStudentDetailHref = (current: URLSearchParams, id: string) =>
  `/students/${id}?${new URLSearchParams({ list: current.toString() })}`;

/** 상세의 출결 기록 쪽 주소. 돌아갈 목록 조건(list)은 그대로 둔다 */
export const createStudentAttendanceHref = (current: URLSearchParams, id: string, page: number) => {
  const params = new URLSearchParams(current);
  params.set('attendancePage', String(page));
  return `/students/${id}?${params}`;
};
