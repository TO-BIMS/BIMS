// @vitest-environment node
import { apiErrors } from '@repo/api';
import { BoardComment, BoardPost, BoardReport } from '@repo/db';
import { errorResponseSchema } from '@repo/db/schemas';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as reportComment } from '@/app/api/board/comments/[id]/reports/route';
import { POST as reportPost } from '@/app/api/board/posts/[id]/reports/route';
import { requireActiveMember } from '@/lib/auth';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn(), requireActiveMember: vi.fn() }));
vi.mock('@/lib/storage', () => ({}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  BoardPost: { findOne: vi.fn() },
  BoardComment: { findOne: vi.fn() },
  BoardReport: { create: vi.fn() },
}));

const ME = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const OTHER = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const POST_ID = 'cccccccccccccccccccccccc';
const COMMENT_ID = 'dddddddddddddddddddddddd';

const lean = (result: unknown) => ({ lean: async () => result }) as never;
const post = { _id: POST_ID, authorId: OTHER, authorWithdrawn: false };
const comment = { _id: COMMENT_ID, postId: POST_ID, authorId: OTHER, authorWithdrawn: false };

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const req = (body: unknown) =>
  new Request('http://localhost/api/board/posts/x/reports', {
    method: 'POST',
    body: JSON.stringify(body),
  });
const errorOf = async (response: Response) =>
  errorResponseSchema.parse(await response.json()).error;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireActiveMember).mockResolvedValue({ user: { id: ME } } as never);
  vi.mocked(BoardPost.findOne).mockReturnValue(lean(post));
  vi.mocked(BoardComment.findOne).mockReturnValue(lean(comment));
});

describe('POST /api/board/posts/[id]/reports', () => {
  it('남의 글을 신고하면 201 Ok, 대기 상태로 저장된다', async () => {
    const response = await reportPost(req({ reason: '  광고 글입니다  ' }), ctx(POST_ID));
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: { ok: true } });
    expect(BoardReport.create).toHaveBeenCalledWith({
      targetType: 'POST',
      targetId: POST_ID,
      postId: POST_ID,
      reporterId: ME,
      reason: '광고 글입니다',
    });
  });

  it('내 글은 400 CANNOT_REPORT_OWN', async () => {
    vi.mocked(BoardPost.findOne).mockReturnValue(lean({ ...post, authorId: ME }));
    const response = await reportPost(req({ reason: '사유' }), ctx(POST_ID));
    expect(response.status).toBe(400);
    expect(await errorOf(response)).toEqual({
      code: 'CANNOT_REPORT_OWN',
      message: '내가 쓴 글이나 댓글은 신고할 수 없습니다.',
    });
    expect(BoardReport.create).not.toHaveBeenCalled();
  });

  it('같은 글을 두 번 신고하면 409 ALREADY_REPORTED', async () => {
    vi.mocked(BoardReport.create).mockRejectedValueOnce(
      Object.assign(new Error('dup'), { code: 11000 }),
    );
    const response = await reportPost(req({ reason: '사유' }), ctx(POST_ID));
    expect(response.status).toBe(409);
    expect(await errorOf(response)).toEqual({
      code: 'ALREADY_REPORTED',
      message: '이미 신고했습니다.',
    });
  });

  it('사유가 비었거나 301자면 400, 300자는 저장된다', async () => {
    const empty = await reportPost(req({ reason: '   ' }), ctx(POST_ID));
    expect((await errorOf(empty)).fields?.reason).toBe('신고 사유를 입력해 주세요.');
    const long = await reportPost(req({ reason: 'a'.repeat(301) }), ctx(POST_ID));
    expect((await errorOf(long)).fields?.reason).toBe('신고 사유는 300자 이내로 입력해 주세요.');
    expect((await reportPost(req({ reason: 'a'.repeat(300) }), ctx(POST_ID))).status).toBe(201);
  });

  it('숨김·삭제·없는 글은 404', async () => {
    vi.mocked(BoardPost.findOne).mockReturnValue(lean(null));
    expect((await reportPost(req({ reason: '사유' }), ctx(POST_ID))).status).toBe(404);
  });

  it('비로그인은 401, 밴된 회원은 403 BANNED', async () => {
    vi.mocked(requireActiveMember).mockRejectedValueOnce(apiErrors.unauthenticated());
    expect((await reportPost(req({ reason: '사유' }), ctx(POST_ID))).status).toBe(401);
    vi.mocked(requireActiveMember).mockRejectedValueOnce(apiErrors.banned());
    const banned = await reportPost(req({ reason: '사유' }), ctx(POST_ID));
    expect((await errorOf(banned)).code).toBe('BANNED');
    expect(BoardReport.create).not.toHaveBeenCalled();
  });
});

describe('POST /api/board/comments/[id]/reports', () => {
  it('남의 댓글을 신고하면 댓글이 달린 글 id도 함께 저장한다', async () => {
    const response = await reportComment(req({ reason: '욕설' }), ctx(COMMENT_ID));
    expect(response.status).toBe(201);
    expect(BoardReport.create).toHaveBeenCalledWith({
      targetType: 'COMMENT',
      targetId: COMMENT_ID,
      postId: POST_ID,
      reporterId: ME,
      reason: '욕설',
    });
  });

  it('내 댓글은 400 CANNOT_REPORT_OWN', async () => {
    vi.mocked(BoardComment.findOne).mockReturnValue(lean({ ...comment, authorId: ME }));
    const response = await reportComment(req({ reason: '사유' }), ctx(COMMENT_ID));
    expect((await errorOf(response)).code).toBe('CANNOT_REPORT_OWN');
  });

  it('댓글이나 그 글이 숨김·삭제면 404', async () => {
    vi.mocked(BoardComment.findOne).mockReturnValueOnce(lean(null));
    expect((await reportComment(req({ reason: '사유' }), ctx(COMMENT_ID))).status).toBe(404);
    vi.mocked(BoardPost.findOne).mockReturnValue(lean(null));
    expect((await reportComment(req({ reason: '사유' }), ctx(COMMENT_ID))).status).toBe(404);
    expect(BoardReport.create).not.toHaveBeenCalled();
  });
});
