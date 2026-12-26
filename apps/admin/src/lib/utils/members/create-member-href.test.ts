import { createMemberHref } from './create-member-href';

const query = { page: 2, limit: 20, status: 'BANNED', q: '광고' } as const;
const encodedQ = encodeURIComponent('광고');

describe('createMemberHref', () => {
  it('조건을 바꾸면 나머지는 두고 1쪽으로 돌아간다', () => {
    expect(createMemberHref(query, 'status', 'ACTIVE')).toBe(
      `/cms/members?status=ACTIVE&q=${encodedQ}`,
    );
  });

  it('값이 비면 그 조건을 지운다', () => {
    expect(createMemberHref(query, 'q', '')).toBe('/cms/members?status=BANNED');
  });

  it('쪽을 바꾸면 조건은 그대로다', () => {
    expect(createMemberHref(query, 'page', '3')).toBe(
      `/cms/members?status=BANNED&q=${encodedQ}&page=3`,
    );
  });
});
