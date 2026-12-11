import type { MockComment } from './mock-types';
import { toBoardComment } from './to-board-comment';

const raw = (overrides: Partial<MockComment> = {}): MockComment => ({
  id: '7',
  postId: 1,
  content: '<b>평문</b>',
  authorId: 'user-1',
  authorNickname: '테스트유저',
  authorBadges: [],
  authorWithdrawn: false,
  isHidden: false,
  createdAt: '2026-12-10T00:00:00.000Z',
  updatedAt: '2026-12-10T00:00:00.000Z',
  ...overrides,
});

describe('toBoardComment (10번 BoardComment)', () => {
  it('본인 댓글이면 isMine은 true이고, MockAPI의 postId·isHidden은 결과에 없다', () => {
    const comment = toBoardComment(raw(), 'user-1');
    expect(comment.isMine).toBe(true);
    expect(comment.content).toBe('<b>평문</b>');
    expect(comment).not.toHaveProperty('postId');
    expect(comment).not.toHaveProperty('isHidden');
  });

  it('남의 댓글, 비로그인, 탈퇴 작성자면 isMine은 false다', () => {
    expect(toBoardComment(raw(), 'user-2').isMine).toBe(false);
    expect(toBoardComment(raw(), null).isMine).toBe(false);
    expect(toBoardComment(raw({ authorWithdrawn: true }), 'user-1').isMine).toBe(false);
  });

  it('updatedAt이 비어 있는 예전 데이터는 createdAt으로 채운다', () => {
    const comment = toBoardComment(
      raw({ updatedAt: undefined as unknown as string, createdAt: 1796716966 }),
      null,
    );
    expect(comment.updatedAt).toBe(comment.createdAt);
  });
});
