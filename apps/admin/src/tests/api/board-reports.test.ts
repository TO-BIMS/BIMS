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
import { dataResponse, errorResponseSchema, pageResponse } from '@repo/db/schemas';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as listComments } from '@/app/api/board/comments/route';
import { POST as approve } from '@/app/api/board/reports/[id]/approve/route';
import { POST as reject } from '@/app/api/board/reports/[id]/reject/route';
import { GET as getReport } from '@/app/api/board/reports/[id]/route';
import { GET as listReports } from '@/app/api/board/reports/route';
import { requireAdmin } from '@/lib/auth';
import { adminBoardReportSchema, adminCommentListItemSchema } from '@/lib/schema/board';
import { recordAudit } from '@/lib/server/audit';

const admins = { find: vi.fn() };
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('tx'));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/storage', () => ({ removeObjects: vi.fn(), toDisplayHtml: (html: string) => html }));
vi.mock('@repo/db', () => ({
  connectDB: async () => ({ connection: { transaction } }),
  getMongoDb: () => ({ collection: () => admins }),
  findMemberUsers: vi.fn(),
  getMemberBadges: vi.fn(),
  buildBoardPostSearch: vi.fn(async () => ({})),
  buildBoardCommentSearch: vi.fn(async () => ({})),
  BoardPost: { find: vi.fn(), findOne: vi.fn(), countDocuments: vi.fn(), updateOne: vi.fn() },
  BoardComment: { find: vi.fn(), findOne: vi.fn(), countDocuments: vi.fn(), updateOne: vi.fn() },
  BoardReport: {
    find: vi.fn(),
    findById: vi.fn(),
    countDocuments: vi.fn(),
    updateOne: vi.fn(),
    updateMany: vi.fn(),
  },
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

describe('POST /api/board/reports/[id]/approve · /reject', () => {
  const REPORT_ID = '222222222222222222222222';
  const reportCtx = { params: Promise.resolve({ id: REPORT_ID }) };
  const request = () => new Request('http://localhost', { method: 'POST' });
  const mockReport = (targetType: 'POST' | 'COMMENT') => {
    const report = {
      _id: REPORT_ID,
      targetType,
      targetId: targetType === 'POST' ? POST_ID : COMMENT_ID,
      postId: POST_ID,
      reporterId: REPORTER,
      reason: '욕설',
      status: 'PENDING',
      createdAt: at,
    };
    vi.mocked(BoardReport.findById)
      .mockReturnValueOnce(query(report))
      .mockReturnValue(query({ ...report, status: 'APPROVED', handledBy: ADMIN, handledAt: at }));
  };

  beforeEach(() => {
    vi.mocked(BoardReport.findById).mockReset();
    vi.mocked(BoardReport.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
    vi.mocked(BoardPost.countDocuments).mockResolvedValue(1 as never);
    vi.mocked(BoardComment.countDocuments).mockResolvedValue(1 as never);
    vi.mocked(BoardPost.findOne).mockReturnValue(query(post));
    vi.mocked(BoardComment.findOne).mockReturnValue(query({ ...comment, hiddenAt: undefined }));
    vi.mocked(BoardPost.find).mockReturnValue(query([post]));
    vi.mocked(BoardComment.find).mockReturnValue(query([comment]));
    admins.find.mockReturnValue({ toArray: async () => [{ _id: ADMIN, name: '관리자' }] });
  });

  it('한 건 조회: 목록과 같은 모양, 없는 신고 → 404, 권한 없음 → 403', async () => {
    mockReport('COMMENT');
    const get = () => getReport(req('http://localhost'), reportCtx);
    const { data } = dataResponse(adminBoardReportSchema.strict()).parse(
      await (await get()).json(),
    );
    expect(data).toMatchObject({
      id: REPORT_ID,
      status: 'PENDING',
      comment: { id: COMMENT_ID, content: '댓글' },
      reporter: { email: 'r@example.com' },
    });
    vi.mocked(BoardReport.findById).mockReset().mockReturnValue(query(null));
    expect((await get()).status).toBe(404);
    vi.mocked(BoardReport.findById).mockClear();
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    expect((await get()).status).toBe(403);
    expect(BoardReport.findById).not.toHaveBeenCalled();
  });

  it.each([
    ['POST', POST_ID, BoardPost, BoardComment, '게시글 신고 1건 승인'],
    ['COMMENT', COMMENT_ID, BoardComment, BoardPost, '댓글 신고 1건 승인'],
  ] as const)(
    '%s 신고 승인: 대상을 숨기고 같은 대상의 대기 신고도 승인, 기록은 하나',
    async (targetType, targetId, Target, Other, summary) => {
      mockReport(targetType);
      const response = await approve(request(), reportCtx);
      const { data } = dataResponse(adminBoardReportSchema.strict()).parse(await response.json());
      expect(data).toMatchObject({ status: 'APPROVED', handledBy: { id: ADMIN, name: '관리자' } });
      const handled = { status: 'APPROVED', handledBy: ADMIN, handledAt: expect.any(Date) };
      expect(BoardReport.updateOne).toHaveBeenCalledWith(
        { _id: REPORT_ID, status: 'PENDING' },
        { $set: handled },
        { session: 'tx' },
      );
      expect(BoardReport.updateMany).toHaveBeenCalledWith(
        { targetType, targetId, status: 'PENDING' },
        { $set: handled },
        { session: 'tx' },
      );
      expect(Target.updateOne).toHaveBeenCalledWith(
        { _id: targetId },
        { $set: { hiddenAt: expect.any(Date), hiddenBy: ADMIN } },
        { timestamps: false, session: 'tx' },
      );
      expect(Other.updateOne).not.toHaveBeenCalled();
      expect(recordAudit).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ role: 'manager' }),
        { action: 'BOARD', targetId: REPORT_ID, summary },
      );
    },
  );

  it('이미 숨긴 글은 처음 숨긴 기록을 유지하고, 삭제된 글은 신고 상태만 바꾼다', async () => {
    mockReport('POST');
    vi.mocked(BoardPost.findOne).mockReturnValue(query({ ...post, hiddenAt: at }));
    expect((await approve(request(), reportCtx)).status).toBe(200);
    mockReport('POST');
    vi.mocked(BoardPost.countDocuments).mockResolvedValue(0 as never);
    vi.mocked(BoardPost.findOne).mockReturnValue(query(null));
    expect((await approve(request(), reportCtx)).status).toBe(200);
    expect(BoardPost.updateOne).not.toHaveBeenCalled();
  });

  it('반려: 그 신고만 바꾸고 글·댓글은 그대로', async () => {
    mockReport('COMMENT');
    expect((await reject(request(), reportCtx)).status).toBe(200);
    expect(BoardReport.updateOne).toHaveBeenCalledWith(
      { _id: REPORT_ID, status: 'PENDING' },
      { $set: { status: 'REJECTED', handledBy: ADMIN, handledAt: expect.any(Date) } },
    );
    expect(BoardReport.updateMany).not.toHaveBeenCalled();
    expect(BoardComment.updateOne).not.toHaveBeenCalled();
    expect(vi.mocked(recordAudit).mock.calls[0]?.[1].summary).toBe('댓글 신고 1건 반려');
  });

  it.each([
    ['승인', approve],
    ['반려', reject],
  ])(
    '이미 처리한 신고 %s → 409, 없는 신고 → 404, 비로그인 → 401. 기록 없음',
    async (_, handler) => {
      mockReport('POST');
      vi.mocked(BoardReport.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
      const handled = await handler(request(), reportCtx);
      expect(handled.status).toBe(409);
      expect(errorResponseSchema.parse(await handled.json()).error).toMatchObject({
        code: 'ALREADY_HANDLED',
        message: '이미 처리한 신고입니다.',
      });
      expect(BoardPost.updateOne).not.toHaveBeenCalled();
      vi.mocked(BoardReport.findById).mockReset().mockReturnValue(query(null));
      expect((await handler(request(), reportCtx)).status).toBe(404);
      vi.mocked(requireAdmin).mockRejectedValue(apiErrors.unauthenticated());
      expect((await handler(request(), reportCtx)).status).toBe(401);
      expect(recordAudit).not.toHaveBeenCalled();
    },
  );
});
