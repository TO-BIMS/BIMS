import type { MockAuthorFields } from './mock-types';
import { toAuthor } from './to-author';

const raw = (overrides: Partial<MockAuthorFields> = {}): MockAuthorFields => ({
  authorId: 'user-1',
  authorNickname: '테스트유저',
  authorBadges: ['FE 16기'],
  authorWithdrawn: false,
  ...overrides,
});

describe('toAuthor (10번 BoardAuthor)', () => {
  it('정상 회원은 닉네임과 기수 뱃지를 담고, 작성자 id·밴 상태는 담지 않는다', () => {
    const author = toAuthor({ ...raw(), authorBanned: true } as MockAuthorFields);
    expect(author).toEqual({ nickname: '테스트유저', badges: ['FE 16기'], withdrawn: false });
  });

  it('기수가 없으면 badges는 빈 배열이다', () => {
    expect(toAuthor(raw({ authorBadges: null })).badges).toEqual([]);
    expect(toAuthor(raw({ authorBadges: [] })).badges).toEqual([]);
  });

  it('탈퇴면 nickname은 null, badges는 빈 배열이다', () => {
    expect(toAuthor(raw({ authorWithdrawn: true }))).toEqual({
      nickname: null,
      badges: [],
      withdrawn: true,
    });
  });
});
