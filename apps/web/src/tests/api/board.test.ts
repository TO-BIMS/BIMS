// @vitest-environment node
import { apiErrors } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  buildBoardPostSearch,
  connectDB,
  countRateLimit,
  findMemberUsers,
  getMemberBadges,
} from '@repo/db';
import { errorResponseSchema } from '@repo/db/schemas';
import { replaceImageKeysWithUrls, replaceImageUrlsWithKeys } from '@repo/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PATCH as patchComment } from '@/app/api/board/comments/[id]/route';
import { GET as getComments, POST as postComment } from '@/app/api/board/posts/[id]/comments/route';
import {
  DELETE as deletePost,
  GET as getPost,
  PATCH as patchPost,
} from '@/app/api/board/posts/[id]/route';
import { POST as createPost, GET as listPosts } from '@/app/api/board/posts/route';
import { getMemberSession, requireActiveMember } from '@/lib/auth';
import { boardCommentSchema, postDetailSchema, postPageSchema } from '@/lib/schema/board';
import { commitUpload, removeObjects } from '@/lib/storage';

const BASE = 'https://cdn-dev.bims.kr';
process.env.NEXT_PUBLIC_R2_PUBLIC_URL = BASE;

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn(), requireActiveMember: vi.fn() }));
vi.mock('@/lib/storage', () => ({
  commitUpload: vi.fn(async (key: string) => key.replace('temp/', 'board/')),
  removeObjects: vi.fn(),
  publicUrl: (key: string) => `${BASE}/${key}`,
  toStorageHtml: (html: string, keyMap?: Record<string, string>) =>
    replaceImageUrlsWithKeys(html, BASE, keyMap),
  toDisplayHtml: (html: string, isDeleted?: (key: string) => boolean) =>
    replaceImageKeysWithUrls(html, BASE, isDeleted),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  countRateLimit: vi.fn(),
  findMemberUsers: vi.fn(),
  getMemberBadges: vi.fn(),
  buildBoardPostSearch: vi.fn(async () => ({})),
  BoardPost: {
    find: vi.fn(),
    findOne: vi.fn(),
    countDocuments: vi.fn(),
    create: vi.fn(),
    updateOne: vi.fn(),
  },
  BoardComment: {
    aggregate: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
  },
}));

const ME = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const OTHER = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const OTHER_WITHDRAWN = 'eeeeeeeeeeeeeeeeeeeeeeee';
const POST_ID = 'cccccccccccccccccccccccc';
const COMMENT_ID = 'dddddddddddddddddddddddd';
const at = new Date('2026-12-14T00:00:00.000Z');

/** Mongoose 쿼리처럼 sort·skip·limit·lean을 이어 부를 수 있는 가짜 */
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
  authorId: ME,
  authorWithdrawn: false,
  title: '제목',
  contentHtml: '<p>본문</p><img src="board/a.png">',
  imageKeys: ['board/a.png'],
  createdAt: at,
  updatedAt: at,
  ...overrides,
});

const commentDoc = (overrides: Record<string, unknown> = {}) => ({
  _id: COMMENT_ID,
  postId: POST_ID,
  authorId: ME,
  authorWithdrawn: false,
  content: '댓글',
  createdAt: at,
  updatedAt: at,
  ...overrides,
});

const users = new Map([
  [
    ME,
    { _id: ME, name: '나', email: 'me@example.com', status: 'BANNED', image: 'profile/me.webp' },
  ],
  [OTHER, { _id: OTHER, name: '남', email: 'other@example.com' }],
  [OTHER_WITHDRAWN, { _id: OTHER_WITHDRAWN, withdrawnAt: at, image: 'profile/old.webp' }],
]);

const ctx = (id = POST_ID) => ({ params: Promise.resolve({ id }) });
const req = (method: string, body?: unknown, url = 'http://localhost/api/board/posts') =>
  new Request(url, { method, body: body === undefined ? undefined : JSON.stringify(body) });
const errorOf = async (response: Response) =>
  errorResponseSchema.parse(await response.json()).error;
const loginAs = (id: string) =>
  vi.mocked(requireActiveMember).mockResolvedValue({ user: { id } } as never);

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(findMemberUsers).mockResolvedValue(users as never);
  vi.mocked(countRateLimit).mockResolvedValue({ count: 1, windowStart: new Date() } as never);
  vi.mocked(getMemberBadges).mockResolvedValue(new Map([[ME, ['FE 16']]]));
  vi.mocked(getMemberSession).mockResolvedValue(null);
  vi.mocked(BoardComment.aggregate).mockResolvedValue([]);
  vi.mocked(BoardPost.findOne).mockReturnValue(query(postDoc()));
  loginAs(ME);
});

describe('GET /api/board/posts', () => {
  it('페이지당 10개, 댓글 수 집계 쿼리는 한 번만 실행된다', async () => {
    const posts = Array.from({ length: 10 }, (_, index) =>
      postDoc({ _id: index.toString(16).padStart(24, '0') }),
    );
    vi.mocked(BoardPost.find).mockReturnValue(query(posts));
    vi.mocked(BoardPost.countDocuments).mockResolvedValue(11 as never);
    vi.mocked(BoardComment.aggregate).mockResolvedValue([{ _id: posts[0]?._id, count: 3 }]);

    const body = postPageSchema.parse(await (await listPosts(req('GET'), ctx())).json());
    expect(body.data).toHaveLength(10);
    expect(body.page).toEqual({ page: 1, limit: 10, total: 11, totalPages: 2 });
    expect(BoardComment.aggregate).toHaveBeenCalledTimes(1);
    expect(findMemberUsers).toHaveBeenCalledTimes(1);
    // 숨김·삭제 댓글은 세지 않는다
    expect(vi.mocked(BoardComment.aggregate).mock.calls[0]?.[0]?.[0]).toMatchObject({
      $match: { hiddenAt: null, deletedAt: null },
    });
    expect(body.data.map((post) => post.commentCount).slice(0, 2)).toEqual([3, 0]);
  });

  it('밴 회원도 이미지를 보내되 밴 상태·이메일은 없다. 이미지가 없거나 탈퇴면 null', async () => {
    vi.mocked(BoardPost.find).mockReturnValue(
      query([
        postDoc(),
        postDoc({ authorId: OTHER }),
        postDoc({ authorId: OTHER_WITHDRAWN }),
        postDoc({ authorId: null, authorWithdrawn: true }),
      ]),
    );
    vi.mocked(BoardPost.countDocuments).mockResolvedValue(4 as never);
    const body = (await (await listPosts(req('GET'), ctx())).json()) as {
      data: { author: unknown }[];
    };
    const withdrawn = { nickname: null, badges: [], withdrawn: true, image: null };
    expect(body.data.map((post) => post.author)).toEqual([
      { nickname: '나', badges: ['FE 16'], withdrawn: false, image: `${BASE}/profile/me.webp` },
      { nickname: '남', badges: [], withdrawn: false, image: null },
      withdrawn,
      withdrawn,
    ]);
  });
});

describe('GET /api/board/posts?q= (검색)', () => {
  // 검색 조건 자체(escape·탈퇴 회원 제외)는 packages/db buildBoardPostSearch 테스트에서 확인한다
  const SEARCH = { $or: [{ title: 'search' }] };
  const list = (q: string) =>
    listPosts(
      req('GET', undefined, `http://localhost/api/board/posts?q=${encodeURIComponent(q)}`),
      ctx(),
    );

  beforeEach(() => {
    vi.mocked(buildBoardPostSearch).mockResolvedValue(SEARCH as never);
    vi.mocked(BoardPost.find).mockReturnValue(query([]));
    vi.mocked(BoardPost.countDocuments).mockResolvedValue(0 as never);
  });

  it('trim한 q를 넘기고, 돌려받은 조건을 숨김·삭제 제외 조건과 합쳐 쓴다', async () => {
    expect((await list(' a.b ')).status).toBe(200);
    expect(buildBoardPostSearch).toHaveBeenCalledWith('a.b');
    const filter = { hiddenAt: null, deletedAt: null, ...SEARCH };
    expect(vi.mocked(BoardPost.find).mock.calls[0]?.[0]).toEqual(filter);
    expect(vi.mocked(BoardPost.countDocuments).mock.calls[0]?.[0]).toEqual(filter);
  });

  it('빈 검색어는 없는 것으로 넘긴다', async () => {
    await list('   ');
    expect(buildBoardPostSearch).toHaveBeenCalledWith(undefined);
  });
});

describe('GET /api/board/posts/[id]', () => {
  it('글 상세 + isMine, 응답이 스키마를 통과한다', async () => {
    vi.mocked(getMemberSession).mockResolvedValue({ user: { id: ME } } as never);
    const detail = postDetailSchema.parse(
      ((await (await getPost(req('GET'), ctx())).json()) as { data: unknown }).data,
    );
    expect(detail.isMine).toBe(true);
    expect(detail.contentHtml).toContain(`${BASE}/board/a.png`);
  });

  it('비로그인은 isMine false', async () => {
    const body = (await (await getPost(req('GET'), ctx())).json()) as { data: { isMine: boolean } };
    expect(body.data.isMine).toBe(false);
  });

  it('숨김·삭제·없는 글은 404', async () => {
    vi.mocked(BoardPost.findOne).mockReturnValue(query(null));
    const response = await getPost(req('GET'), ctx());
    expect(response.status).toBe(404);
    expect((await errorOf(response)).message).toBe('삭제되었거나 존재하지 않는 글입니다.');
  });

  it('탈퇴한 작성자의 본문 이미지는 "삭제된 이미지" 안내로 바뀐다', async () => {
    vi.mocked(BoardPost.findOne).mockReturnValue(
      query(postDoc({ authorId: null, authorWithdrawn: true })),
    );
    const body = (await (await getPost(req('GET'), ctx())).json()) as {
      data: { contentHtml: string; author: { withdrawn: boolean } };
    };
    expect(body.data.contentHtml).toContain('deleted-image');
    expect(body.data.author.withdrawn).toBe(true);
  });
});

describe('쓰기 API 권한', () => {
  const validPost = { title: '제목', contentHtml: '<p>본문</p>', imageKeys: [] };

  it('비로그인은 401', async () => {
    vi.mocked(requireActiveMember).mockRejectedValue(apiErrors.unauthenticated());
    expect((await createPost(req('POST', validPost), ctx())).status).toBe(401);
    expect((await patchPost(req('PATCH', validPost), ctx())).status).toBe(401);
    expect((await deletePost(req('DELETE'), ctx())).status).toBe(401);
    expect((await postComment(req('POST', { content: 'a' }), ctx())).status).toBe(401);
  });

  it('밴된 회원의 글쓰기는 403 BANNED, 읽기는 가능', async () => {
    vi.mocked(requireActiveMember).mockRejectedValue(apiErrors.banned());
    expect((await errorOf(await createPost(req('POST', validPost), ctx()))).code).toBe('BANNED');
    expect((await getPost(req('GET'), ctx())).status).toBe(200);
  });

  it('남의 글 수정·삭제는 403 FORBIDDEN', async () => {
    loginAs(OTHER);
    expect((await errorOf(await patchPost(req('PATCH', validPost), ctx()))).code).toBe('FORBIDDEN');
    expect((await errorOf(await deletePost(req('DELETE'), ctx()))).code).toBe('FORBIDDEN');
  });
});

describe('글·댓글 작성 횟수 제한 (회원당 10분)', () => {
  const writePost = () =>
    createPost(req('POST', { title: '제목', contentHtml: '<p>본문</p>', imageKeys: [] }), ctx());
  const writeComment = () => postComment(req('POST', { content: '댓글' }), ctx());

  // 진짜 카운터처럼 key마다 따로 센다
  beforeEach(() => {
    const counts = new Map<string, number>();
    const windowStart = new Date();
    vi.mocked(countRateLimit).mockImplementation(async (key) => {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return { count: counts.get(key), windowStart } as never;
    });
    vi.mocked(BoardPost.create).mockResolvedValue({ _id: POST_ID } as never);
    vi.mocked(BoardComment.create).mockResolvedValue({ toObject: () => commentDoc() } as never);
  });

  it.each([
    ['글', 5, writePost, BoardPost.create, `BOARD_POST:${ME}`],
    ['댓글', 10, writeComment, BoardComment.create, `BOARD_COMMENT:${ME}`],
  ])('%s은 %i개까지 저장되고 그다음은 429', async (name, max, write, create, key) => {
    for (let count = 1; count <= max; count += 1) {
      expect((await write()).status).toBe(201);
    }
    const blocked = await write();
    expect(blocked.status).toBe(429);
    expect(await errorOf(blocked)).toMatchObject({
      code: 'RATE_LIMITED',
      message: `${name}은 10분에 ${max}개까지 쓸 수 있습니다. 10분 후 다시 시도해 주세요.`,
    });
    expect(create).toHaveBeenCalledTimes(max);
    expect(countRateLimit).toHaveBeenLastCalledWith(key, 600_000, expect.any(Date));

    // 다른 회원은 막히지 않는다
    loginAs(OTHER);
    expect((await write()).status).toBe(201);
  });

  it('수정은 세지 않는다', async () => {
    vi.mocked(BoardComment.findOne).mockReturnValue(query(commentDoc()));
    vi.mocked(BoardComment.findOneAndUpdate).mockReturnValue(query(commentDoc()));
    const post = { title: '제목', contentHtml: '<p>본문</p>', imageKeys: [] };
    expect((await patchPost(req('PATCH', post), ctx())).status).toBe(200);
    const comment = await patchComment(req('PATCH', { content: '수정' }), ctx(COMMENT_ID));
    expect(comment.status).toBe(200);
    expect(countRateLimit).not.toHaveBeenCalled();
  });
});

describe('POST·PATCH /api/board/posts 본문·이미지', () => {
  const img = (key: string) => `<img src="${BASE}/${key}">`;

  it('6번째 이미지를 첨부하면 400', async () => {
    const keys = Array.from({ length: 6 }, (_, index) => `temp/${index}.png`);
    const response = await createPost(
      req('POST', {
        title: '제목',
        contentHtml: `<p>본문</p>${keys.map(img).join('')}`,
        imageKeys: keys,
      }),
      ctx(),
    );
    expect(response.status).toBe(400);
    expect((await errorOf(response)).fields?.imageKeys).toBe('이미지는 5장까지 첨부할 수 있습니다');
  });

  it('sanitize하고 temp/를 board/로 옮겨 키로 저장한다. imageKeys에 없는 <img>는 지운다', async () => {
    vi.mocked(BoardPost.create).mockResolvedValue({ _id: POST_ID } as never);
    const contentHtml = `<p>본문<script>alert(1)</script></p>${img('temp/new.png')}${img('temp/extra.png')}`;
    const response = await createPost(
      req('POST', { title: ' 제목 ', contentHtml, imageKeys: ['temp/new.png'] }),
      ctx(),
    );
    expect(response.status).toBe(201);
    expect(commitUpload).toHaveBeenCalledWith('temp/new.png', 'BOARD');
    expect(BoardPost.create).toHaveBeenCalledWith({
      authorId: ME,
      title: '제목',
      contentHtml: '<p>본문</p><img src="board/new.png">',
      imageKeys: ['board/new.png'],
    });
  });

  it('DB에 연결하지 못하면 이미지를 옮기지 않는다', async () => {
    vi.mocked(connectDB).mockRejectedValueOnce(new Error('연결 실패'));
    const response = await createPost(
      req('POST', {
        title: '제목',
        contentHtml: `<p>본문</p>${img('temp/new.png')}`,
        imageKeys: ['temp/new.png'],
      }),
      ctx(),
    );
    expect(response.status).toBe(500);
    expect(commitUpload).not.toHaveBeenCalled();
  });

  it('이 글의 것이 아닌 board/ 키는 400 INVALID_UPLOAD, 새 이미지는 옮기지 않는다', async () => {
    const response = await createPost(
      req('POST', {
        title: '제목',
        contentHtml: `<p>본문</p>${img('temp/new.png')}${img('board/other.png')}`,
        imageKeys: ['temp/new.png', 'board/other.png'],
      }),
      ctx(),
    );
    expect((await errorOf(response)).code).toBe('INVALID_UPLOAD');
    // 먼저 옮기면 board/ 파일이 어느 글에도 속하지 않고 남는다
    expect(commitUpload).not.toHaveBeenCalled();
  });

  it('글 수정으로 빠진 이미지는 R2에서 지워진다', async () => {
    const response = await patchPost(
      req('PATCH', { title: '제목', contentHtml: '<p>새 본문</p>', imageKeys: [] }),
      ctx(),
    );
    expect(response.status).toBe(200);
    expect(removeObjects).toHaveBeenCalledWith(['board/a.png']);
  });

  it('글 삭제는 soft 삭제 + 이미지 삭제', async () => {
    expect((await deletePost(req('DELETE'), ctx())).status).toBe(200);
    expect(vi.mocked(BoardPost.updateOne).mock.calls[0]?.[1]).toMatchObject({
      $set: { deletedAt: expect.any(Date) },
    });
    expect(removeObjects).toHaveBeenCalledWith(['board/a.png']);
  });
});

describe('댓글', () => {
  it('501자 댓글은 400, 500자는 저장된다', async () => {
    const long = await postComment(req('POST', { content: 'a'.repeat(501) }), ctx());
    expect(long.status).toBe(400);

    vi.mocked(BoardComment.create).mockResolvedValue({
      toObject: () => commentDoc({ content: 'a'.repeat(500) }),
    } as never);
    const ok = await postComment(req('POST', { content: 'a'.repeat(500) }), ctx());
    expect(ok.status).toBe(201);
    const body = (await ok.json()) as { data: unknown };
    expect(boardCommentSchema.parse(body.data).isMine).toBe(true);
  });

  it('댓글 content는 평문 그대로 돌려준다(화면이 텍스트로 출력)', async () => {
    vi.mocked(BoardComment.find).mockReturnValue(query([commentDoc({ content: '<b>x</b>' })]));
    const body = (await (await getComments(req('GET'), ctx())).json()) as {
      data: { content: string }[];
    };
    expect(body.data[0]?.content).toBe('<b>x</b>');
  });

  it('글이 숨김·삭제면 댓글 목록도 404', async () => {
    vi.mocked(BoardPost.findOne).mockReturnValue(query(null));
    expect((await getComments(req('GET'), ctx())).status).toBe(404);
  });

  it('남의 댓글 수정은 403', async () => {
    vi.mocked(BoardComment.findOne).mockReturnValue(query(commentDoc({ authorId: OTHER })));
    const response = await patchComment(req('PATCH', { content: '수정' }), ctx(COMMENT_ID));
    expect((await errorOf(response)).code).toBe('FORBIDDEN');
  });
});
