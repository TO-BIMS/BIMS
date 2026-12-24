import type { MemberListQuery } from '@/lib/schema/members';

/** 지금 조건을 유지한 채 하나만 바꾼 회원 관리 주소. 값이 비면 그 조건을 지운다 */
export const createMemberHref = (
  query: MemberListQuery,
  name: 'status' | 'q' | 'page',
  value: string,
) => {
  const params = new URLSearchParams();
  // 조건이 바뀌면 1쪽부터 보므로 page는 옮기지 않는다
  if (query.status) params.set('status', query.status);
  if (query.q) params.set('q', String(query.q));
  if (value) params.set(name, value);
  else params.delete(name);
  return `/cms/members?${params}`;
};
