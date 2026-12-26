import type { ApplicationListQuery } from '@/lib/schema/applications';

/** 지금 조건을 유지한 채 하나만 바꾼 신청 목록 주소. 값이 비면 그 조건을 지운다 */
export const createApplicationHref = (
  query: ApplicationListQuery,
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
  return `/applications?${params}`;
};

/** 상세 주소. "신청 목록"이 보던 조건으로 돌아가게 지금 목록의 조건을 list에 담는다 */
export const createApplicationDetailHref = (current: URLSearchParams, id: string) =>
  `/applications/${id}?${new URLSearchParams({ list: current.toString() })}`;
