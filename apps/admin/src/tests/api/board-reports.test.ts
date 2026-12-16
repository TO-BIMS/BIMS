// @vitest-environment node
import { apiErrors } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  BoardReport,
  buildBoardCommentSearch,
  findMemberUsers,
  getMemberBadges,
} from '@repo/db';
import { pageResponse } from '@repo/db/schemas';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as listComments } from '@/app/api/board/comments/route';
import { GET as listReports } from '@/app/api/board/reports/route';
import { requireAdmin } from '@/lib/auth';
import { adminBoardReportSchema, adminCommentListItemSchema } from '@/lib/schema/board';

const admins = { find: vi.fn() };

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/storage', () => ({ removeObjects: vi.fn(), toDisplayHtml: (html: string) => html }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  getMongoDb: () => ({ collection: () => admins }),
  findMemberUsers: vi.fn(),
  getMemberBadges: vi.fn(),
  buildBoardPostSearch: vi.fn(async () => ({})),
  buildBoardCommentSearch: vi.fn(async () => ({})),
  BoardPost: { find: vi.fn() },
  BoardComment: { find: vi.fn(), countDocuments: vi.fn() },
  BoardReport: { find: vi.fn(), countDocuments: vi.fn() },
}));

const ADMIN = 'eeeeeeeeeeeeeeeeeeeeeeee';
const AUTHOR = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const REPORTER = 'ffffffffffffffffffffffff';
const POST_ID = 'cccccccccccccccccccccccc';
const DELETED_POST_ID = '111111111111111111111111';
const COMMENT_ID = 'dddddddddddddddddddddddd';
const at = new Date('2026-12-16T00:00:00.000Z');

const query = (result: unknown) => {
  const chain = {
    sort: () => chain,
    skip: () => chain,
    limit: () => chain,
    lean: async () => result,
  };
  return chain as never;
};
const req = (url: string) => new Request(url);
const ctx = { params: Promise.resolve({}) };

const post = {
  _id: POST_ID,
  authorId: AUTHOR,
  authorWithdrawn: false,
  title: '제목',
  createdAt: at,
};
const comment = {
  _id: COMMENT_ID,
  postId: POST_ID,
  authorId: AUTHOR,
  authorWithdrawn: false,
  content: '댓글',
  hiddenAt: at,
  createdAt: at,
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN } },
    role: 'manager',
  } as never);
  vi.mocked(findMemberUsers).mockResolvedValue(
    new Map([
      [AUTHOR, { _id: AUTHOR, name: '작성자', email: 'a@example.com' }],
      [REPORTER, { _id: REPORTER, name: '신고자', email: 'r@example.com' }],
    ]) as never,
  );
  vi.mocked(getMemberBadges).mockResolvedValue(new Map());
});

describe('GET /api/board/comments (admin "댓글" 탭)', () => {
  it('숨김 포함, 삭제·삭제된 글의 댓글 제외, 최신순. 글 제목과 작성자 이메일이 있다', async () => {
    vi.mocked(BoardPost.find)
      .mockReturnValueOnce(query([{ _id: DELETED_POST_ID }]))
      .mockReturnValueOnce(query([{ _id: POST_ID, title: '제목' }]));
    vi.mocked(BoardComment.find).mockReturnValue(query([comment]));
    vi.mocked(BoardComment.countDocuments).mockResolvedValue(1 as never);
    vi.mocked(buildBoardCommentSearch).mockResolvedValue({ $or: [] });

    const response = await listComments(
      req('http://localhost/api/board/comments?q=%20버그%20&visibility=HIDDEN'),
      ctx,
    );
    const body = pageResponse(adminCommentListItemSchema).parse(await response.json());
    expect(body.data[0]).toMatchObject({
      post: { id: POST_ID, title: '제목' },
      author: { email: 'a@example.com' },
      hiddenAt: at.toISOString(),
    });
    expect(buildBoardCommentSearch).toHaveBeenCalledWith('버그');
    expect(vi.mocked(BoardComment.find).mock.calls[0]?.[0]).toEqual({
      deletedAt: null,
      postId: { $nin: [DELETED_POST_ID] },
      hiddenAt: { $ne: null },
      $or: [],
    });
  });

  it('비로그인은 401', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.unauthenticated());
    expect((await listComments(req('http://localhost/api/board/comments'), ctx)).status).toBe(401);
  });
});

describe('GET /api/board/reports (admin "신고" 탭)', () => {
  it('대상·작성자·신고자·처리자를 채우고, 탈퇴한 신고자는 "탈퇴한 사용자"', async () => {
    vi.mocked(BoardReport.find).mockReturnValue(
      query([
        {
          _id: '222222222222222222222222',
          targetType: 'COMMENT',
          targetId: COMMENT_ID,
          postId: POST_ID,
          reporterId: REPORTER,
          reason: '욕설',
          status: 'APPROVED',
          handledBy: ADMIN,
          handledAt: at,
          createdAt: at,
        },
        {
          _id: '333333333333333333333333',
          targetType: 'POST',
          targetId: DELETED_POST_ID,
          postId: DELETED_POST_ID,
          reporterId: null,
          reason: '광고',
          status: 'PENDING',
          createdAt: at,
        },
      ]),
    );
    vi.mocked(BoardReport.countDocuments).mockResolvedValue(2 as never);
    vi.mocked(BoardPost.find).mockReturnValue(
      query([post, { ...post, _id: DELETED_POST_ID, title: '삭제된 글', deletedAt: at }]),
    );
    vi.mocked(BoardComment.find).mockReturnValue(query([comment]));
    admins.find.mockReturnValue({ toArray: async () => [{ _id: ADMIN, name: '관리자' }] });

    const response = await listReports(
      req('http://localhost/api/board/reports?status=APPROVED&targetType=COMMENT'),
      ctx,
    );
    const body = pageResponse(adminBoardReportSchema).parse(await response.json());
    expect(vi.mocked(BoardReport.find).mock.calls[0]?.[0]).toEqual({
      status: 'APPROVED',
      targetType: 'COMMENT',
    });
    expect(body.data[0]).toMatchObject({
      post: { id: POST_ID, title: '제목' },
      comment: { id: COMMENT_ID, content: '댓글' },
      targetAuthor: { nickname: '작성자' },
      targetState: 'HIDDEN',
      reporter: { nickname: '신고자', email: 'r@example.com', withdrawn: false },
      handledBy: { id: ADMIN, name: '관리자' },
    });
    expect(body.data[1]).toMatchObject({
      comment: null,
      targetState: 'DELETED',
      reporter: { nickname: null, withdrawn: true },
      handledBy: null,
      handledAt: null,
    });
  });

  it('잘못된 status는 400', async () => {
    const response = await listReports(req('http://localhost/api/board/reports?status=DONE'), ctx);
    expect(response.status).toBe(400);
  });
});
