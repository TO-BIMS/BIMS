// @vitest-environment node
import { apiErrors } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  buildBoardPostSearch,
  findMemberUsers,
  getMemberBadges,
} from '@repo/db';
import { errorResponseSchema, pageResponse } from '@repo/db/schemas';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as hideComment } from '@/app/api/board/comments/[id]/hide/route';
import { DELETE as deleteComment } from '@/app/api/board/comments/[id]/route';
import { POST as unhideComment } from '@/app/api/board/comments/[id]/unhide/route';
import { POST as hidePost } from '@/app/api/board/posts/[id]/hide/route';
import { DELETE as deletePost, GET as getPost } from '@/app/api/board/posts/[id]/route';
import { POST as unhidePost } from '@/app/api/board/posts/[id]/unhide/route';
import { GET as listPosts } from '@/app/api/board/posts/route';
import { requireAdmin } from '@/lib/auth';
import { adminPostDetailSchema, adminPostListItemSchema } from '@/lib/schema/board';
import { recordAudit } from '@/lib/server/audit';
import { removeObjects } from '@/lib/storage';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/storage', () => ({
  removeObjects: vi.fn(),
  toDisplayHtml: (html: string) => html,
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  findMemberUsers: vi.fn(),
  getMemberBadges: vi.fn(),
  buildBoardPostSearch: vi.fn(async () => ({})),
  BoardPost: { find: vi.fn(), findOne: vi.fn(), countDocuments: vi.fn(), updateOne: vi.fn() },
  BoardComment: { aggregate: vi.fn(), find: vi.fn(), findOne: vi.fn(), updateOne: vi.fn() },
}));

const ADMIN = 'eeeeeeeeeeeeeeeeeeeeeeee';
const AUTHOR = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const POST_ID = 'cccccccccccccccccccccccc';
const at = new Date('2026-12-14T00:00:00.000Z');

const query = (result: unknown) => {
  const chain = {
    sort: () => chain,
    skip: () => chain,
    limit: () => chain,
    lean: async () => result,
  };
  return chain as never;
};
const postDoc = (overrides: Record<string, unknown> = {}) => ({
  _id: POST_ID,
  authorId: AUTHOR,
  authorWithdrawn: false,
  title: '제목',
  contentHtml: '<p>본문</p>',
  imageKeys: ['board/a.png'],
  createdAt: at,
  updatedAt: at,
  ...overrides,
});

const ctx = (id = POST_ID) => ({ params: Promise.resolve({ id }) });
const req = (method: string, url = 'http://localhost/api/board/posts') =>
  new Request(url, { method });
const errorOf = async (response: Response) =>
  errorResponseSchema.parse(await response.json()).error;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN } },
    role: 'manager',
  } as never);
  vi.mocked(findMemberUsers).mockResolvedValue(
    new Map([
      [AUTHOR, { _id: AUTHOR, name: '작성자', email: 'a@example.com', status: 'BANNED' }],
    ]) as never,
  );
  vi.mocked(getMemberBadges).mockResolvedValue(new Map([[AUTHOR, []]]));
  vi.mocked(BoardComment.aggregate).mockResolvedValue([{ _id: POST_ID, count: 2 }]);
  vi.mocked(BoardPost.findOne).mockReturnValue(query(postDoc()));
});

describe('GET /api/board/posts (admin)', () => {
  it('숨김 포함, 삭제 제외. 작성자에 이메일·상태가 있다', async () => {
    vi.mocked(BoardPost.find).mockReturnValue(query([postDoc({ hiddenAt: at })]));
    vi.mocked(BoardPost.countDocuments).mockResolvedValue(1 as never);
    const response = await listPosts(req('GET'), ctx());
    const body = pageResponse(adminPostListItemSchema).parse(await response.json());
    expect(body.data[0]).toMatchObject({
      commentCount: 2,
      hiddenAt: at.toISOString(),
      author: { email: 'a@example.com', status: 'BANNED', userId: AUTHOR },
    });
    expect(body.page.limit).toBe(20);
    expect(vi.mocked(BoardPost.find).mock.calls[0]?.[0]).toEqual({ deletedAt: null });
    // 관리자 댓글 수는 삭제만 빼고 숨김은 센다
    expect(vi.mocked(BoardComment.aggregate).mock.calls[0]?.[0]?.[0]).toEqual({
      $match: { postId: { $in: [POST_ID] }, deletedAt: null },
    });
  });

  it('q를 넘기고 돌려받은 검색 조건을 visibility 조건과 합쳐 쓴다(visibility=HIDDEN)', async () => {
    // 검색 조건 자체(escape·탈퇴 회원 제외)는 packages/db buildBoardPostSearch 테스트에서 확인한다
    const search = { $or: [{ title: 'search' }] };
    vi.mocked(buildBoardPostSearch).mockResolvedValue(search as never);
    vi.mocked(BoardPost.find).mockReturnValue(query([]));
    vi.mocked(BoardPost.countDocuments).mockResolvedValue(0 as never);
    await listPosts(req('GET', 'http://localhost/api/board/posts?q=a.b&visibility=HIDDEN'), ctx());
    expect(buildBoardPostSearch).toHaveBeenCalledWith('a.b');
    expect(vi.mocked(BoardPost.find).mock.calls[0]?.[0]).toEqual({
      deletedAt: null,
      hiddenAt: { $ne: null },
      ...search,
    });
  });

  it('비로그인은 401', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.unauthenticated());
    expect((await listPosts(req('GET'), ctx())).status).toBe(401);
  });
});

describe('GET /api/board/posts/[id] (admin)', () => {
  it('숨김 포함 상세 + 댓글 전체(숨김 포함, 삭제 제외)', async () => {
    vi.mocked(BoardComment.find).mockReturnValue(
      query([
        {
          _id: 'dddddddddddddddddddddddd',
          postId: POST_ID,
          authorId: null,
          authorWithdrawn: true,
          content: 'x',
          hiddenAt: at,
          createdAt: at,
        },
      ]),
    );
    const body = (await (await getPost(req('GET'), ctx())).json()) as { data: unknown };
    const detail = adminPostDetailSchema.parse(body.data);
    expect(detail.comments[0]?.author).toMatchObject({
      withdrawn: true,
      email: null,
      status: null,
    });
    expect(vi.mocked(BoardComment.find).mock.calls[0]?.[0]).toEqual({
      postId: POST_ID,
      deletedAt: null,
    });
  });

  it('삭제된 글은 404', async () => {
    vi.mocked(BoardPost.findOne).mockReturnValue(query(null));
    expect((await errorOf(await getPost(req('GET'), ctx()))).message).toBe(
      '삭제되었거나 존재하지 않는 글입니다.',
    );
  });
});

describe('숨김·삭제 (admin)', () => {
  it('숨김은 hiddenAt·hiddenBy를 남기고 updatedAt("(수정됨)")은 바꾸지 않는다', async () => {
    expect((await hidePost(req('POST'), ctx())).status).toBe(200);
    expect(BoardPost.updateOne).toHaveBeenCalledWith(
      { _id: POST_ID },
      { $set: { hiddenAt: expect.any(Date), hiddenBy: ADMIN } },
      { timestamps: false },
    );
  });

  it('이미 숨긴 글을 다시 숨겨도 성공, 저장은 하지 않는다. 해제는 지운다', async () => {
    vi.mocked(BoardPost.findOne).mockReturnValue(query(postDoc({ hiddenAt: at })));
    expect((await hidePost(req('POST'), ctx())).status).toBe(200);
    expect(BoardPost.updateOne).not.toHaveBeenCalled();
    expect((await unhidePost(req('POST'), ctx())).status).toBe(200);
    expect(vi.mocked(BoardPost.updateOne).mock.calls[0]?.[1]).toEqual({
      $unset: { hiddenAt: 1, hiddenBy: 1 },
    });
  });

  it('글 삭제는 soft 삭제 + 이미지 삭제', async () => {
    expect((await deletePost(req('DELETE'), ctx())).status).toBe(200);
    expect(removeObjects).toHaveBeenCalledWith(['board/a.png']);
  });

  it('없는 댓글 삭제는 404', async () => {
    vi.mocked(BoardComment.findOne).mockReturnValue(query(null));
    expect((await deleteComment(req('DELETE'), ctx())).status).toBe(404);
    expect(recordAudit).not.toHaveBeenCalled();
  });

  // 이미 그 상태라 바뀐 것이 없어도 성공하면 기록한다 (20번)
  it.each([
    ['게시글 1건 숨김', hidePost],
    ['게시글 1건 숨김 해제', unhidePost],
    ['게시글 1건 삭제', deletePost],
    ['댓글 1건 숨김', hideComment],
    ['댓글 1건 숨김 해제', unhideComment],
    ['댓글 1건 삭제', deleteComment],
  ])('성공하면 감사 로그 "%s" 하나', async (summary, handler) => {
    vi.mocked(BoardPost.findOne).mockReturnValue(query(postDoc({ hiddenAt: at })));
    vi.mocked(BoardComment.findOne).mockReturnValue(query({ _id: POST_ID, hiddenAt: at }));
    expect((await handler(req('POST'), ctx())).status).toBe(200);
    expect(recordAudit).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ role: 'manager' }),
      { action: 'BOARD', targetId: POST_ID, summary },
    );
  });
});
