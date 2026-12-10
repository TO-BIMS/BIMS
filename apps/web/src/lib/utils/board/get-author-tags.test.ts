import type { Author } from '@/types';

import { getAuthorTags } from './get-author-tags';

const author = (overrides: Partial<Author> = {}): Author => ({
  id: 'user-1',
  nickname: '테스트유저',
  badges: [],
  withdrawn: false,
  banned: false,
  ...overrides,
});

const labels = (target: Author) => getAuthorTags(target).map((tag) => tag.label);

describe('getAuthorTags', () => {
  it('기수가 있으면 기수 태그만 보인다', () => {
    expect(labels(author({ badges: ['FE 16기', 'BE 3기'] }))).toEqual(['FE 16기', 'BE 3기']);
  });

  it('기수가 없으면 회원 태그를 붙인다', () => {
    expect(getAuthorTags(author())).toEqual([{ label: '회원', kind: 'member' }]);
  });

  it('정지된 회원은 기수 태그를 숨기고 정지 태그만 보인다', () => {
    expect(getAuthorTags(author({ badges: ['FE 16기', '멘토'], banned: true }))).toEqual([
      { label: '정지', kind: 'banned' },
    ]);
    expect(labels(author({ banned: true }))).toEqual(['정지']);
  });

  it('탈퇴한 사용자는 기수·정지와 관계없이 탈퇴 태그만 보인다', () => {
    expect(getAuthorTags(author({ withdrawn: true, badges: ['FE 16기'], banned: true }))).toEqual([
      { label: '탈퇴', kind: 'withdrawn' },
    ]);
  });

  it('어떤 작성자든 태그가 최소 1개다', () => {
    const cases = [author(), author({ banned: true }), author({ withdrawn: true })];
    cases.forEach((target) => expect(getAuthorTags(target).length).toBeGreaterThan(0));
  });
});
