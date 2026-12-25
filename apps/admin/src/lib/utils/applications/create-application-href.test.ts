import { createApplicationDetailHref, createApplicationHref } from './create-application-href';

const cohortId = '64b0000000000000000000c1';
const query = { page: 2, limit: 20, cohortId, status: 'SUBMITTED', q: 'hong' } as const;

describe('createApplicationHref', () => {
  it('조건을 바꾸거나 비우면 나머지는 두고 1쪽으로 돌아간다', () => {
    expect(createApplicationHref(query, 'status', 'REVIEWING')).toBe(
      `/applications?cohortId=${cohortId}&status=REVIEWING&q=hong`,
    );
    expect(createApplicationHref(query, 'cohortId', '')).toBe(
      '/applications?status=SUBMITTED&q=hong',
    );
  });

  it('쪽을 바꾸면 조건은 그대로다', () => {
    expect(createApplicationHref(query, 'page', '3')).toBe(
      `/applications?cohortId=${cohortId}&status=SUBMITTED&q=hong&page=3`,
    );
  });

  it('상세 주소에 보던 조건을 담는다', () => {
    const href = createApplicationDetailHref(new URLSearchParams('status=REVIEWING&page=2'), 'a1');
    expect(new URL(href, 'http://localhost').searchParams.get('list')).toBe(
      'status=REVIEWING&page=2',
    );
  });
});
