import { AT, ID } from '../test-fixtures';
import { adminPostDetailSchema } from './admin-post-detail-schema';
import { adminPostListQuerySchema } from './admin-post-list-query-schema';

const withdrawn = {
  userId: null,
  nickname: null,
  email: null,
  badges: [],
  withdrawn: true,
  status: null,
};

describe('10번 admin 게시판', () => {
  it('AdminPostDetail: 탈퇴 작성자, 숨김 댓글 포함', () => {
    expect(
      adminPostDetailSchema.safeParse({
        id: ID,
        title: '제목',
        author: withdrawn,
        commentCount: 1,
        hiddenAt: null,
        createdAt: AT,
        contentHtml: '<p>본문</p>',
        updatedAt: AT,
        comments: [{ id: ID, content: '댓글', author: withdrawn, hiddenAt: AT, createdAt: AT }],
      }).success,
    ).toBe(true);
  });

  it('AdminPostListQuery: visibility 기본 ALL', () => {
    expect(adminPostListQuerySchema.parse({})).toEqual({
      page: 1,
      limit: 20,
      visibility: 'ALL',
      q: undefined,
    });
    expect(adminPostListQuerySchema.safeParse({ visibility: 'DELETED' }).success).toBe(false);
  });
});
