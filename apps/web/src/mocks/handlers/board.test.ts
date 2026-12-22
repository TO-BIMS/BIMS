import { setupServer } from 'msw/node';

import { boardCommentSchema, postDetailSchema, postListItemSchema } from '@/lib/schema/board';
import { MOCK_AUTHOR_IDS, MOCK_POST_IDS, mockAuthors, resetBoardDb } from '@/mocks/data/board';
import { mockMes, mockSession } from '@/mocks/data/me';

import { boardHandlers } from './board';
import { uploadHandlers } from './uploads';

// MSW 게시판 핸들러가 10번 명세(API 스키마·에러·완료 기준)대로 응답하는지 확인한다
const server = setupServer(...boardHandlers, ...uploadHandlers);

const api = (path: string, init?: { method?: string; body?: unknown }) =>
  fetch(`${location.origin}/api${path}`, {
    method: init?.method ?? 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 테스트에서 응답 JSON 필드를 바로 읽는다
const json = async (response: Response) => (await response.json()) as Record<string, any>;

const newPost = { title: '제목', contentHtml: '<p>본문</p>', imageKeys: [] };

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  resetBoardDb();
  mockSession.me = mockMes.ACTIVE_ME;
});
afterAll(() => server.close());

describe('읽기', () => {
  it('목록은 숨김·삭제를 빼고 10개씩, 최신순, page 정보를 준다', async () => {
    const first = await json(await api('/board/posts'));
    expect(first.data).toHaveLength(10);
    expect(first.page).toEqual({ page: 1, limit: 10, total: 12, totalPages: 2 });
    first.data.forEach((item: unknown) => postListItemSchema.parse(item));
    const dates = first.data.map((item: { createdAt: string }) => item.createdAt);
    expect(dates).toEqual(dates.toSorted().reverse());

    const second = await json(await api('/board/posts?page=2'));
    expect(second.data).toHaveLength(2);
    const ids = [...first.data, ...second.data].map((item: { id: string }) => item.id);
    expect(ids).not.toContain(MOCK_POST_IDS.hidden);
    expect(ids).not.toContain(MOCK_POST_IDS.deleted);
  });

  it('q는 제목 또는 작성자 닉네임으로 찾는다(대소문자 무시, 특수문자는 글자 그대로, 숨김 제외)', async () => {
    const titles = async (q: string) =>
      (await json(await api(`/board/posts?q=${encodeURIComponent(q)}`))).data.map(
        (item: { title: string }) => item.title,
      );
    expect(await titles('구경꾼')).toEqual([
      '면접 준비 팁 있을까요?',
      'Git 브랜치 전략 질문드립니다',
    ]);
    expect(await titles('typescript')).toEqual(['TypeScript 제네릭이 어려워요']);
    expect(await titles('.')).toEqual(['Next.js App Router 질문']);
    // 탈퇴 작성자의 글은 제목으로만 찾힌다
    expect(await titles('탈퇴')).toEqual(['탈퇴한 사용자가 남긴 글']);
    const none = await json(await api('/board/posts?q=없는검색어'));
    expect(none.data).toEqual([]);
    expect(none.page.total).toBe(0);
    expect((await api(`/board/posts?q=${'가'.repeat(51)}`)).status).toBe(400);
  });

  it('잘못된 page는 400', async () => {
    expect((await api('/board/posts?page=0')).status).toBe(400);
  });

  it('목록과 상세의 댓글 수가 같고, 숨김·삭제 댓글은 세지 않는다', async () => {
    const list = await json(await api('/board/posts?page=2'));
    const item = list.data.find((post: { id: string }) => post.id === MOCK_POST_IDS.withComments);
    const detail = await json(await api(`/board/posts/${MOCK_POST_IDS.withComments}`));
    const comments = await json(await api(`/board/posts/${MOCK_POST_IDS.withComments}/comments`));

    expect(comments.data).toHaveLength(3);
    expect(item.commentCount).toBe(3);
    expect(detail.data.commentCount).toBe(3);
  });

  it('숨김·삭제·없는 글은 404, 형식이 틀린 id는 400', async () => {
    const hidden = await api(`/board/posts/${MOCK_POST_IDS.hidden}`);
    expect(hidden.status).toBe(404);
    expect((await json(hidden)).error).toEqual({
      code: 'NOT_FOUND',
      message: '삭제되었거나 존재하지 않는 글입니다.',
    });
    expect((await api(`/board/posts/${MOCK_POST_IDS.deleted}/comments`)).status).toBe(404);
    expect((await api('/board/posts/ffffffffffffffffffffffff')).status).toBe(404);
    expect((await api('/board/posts/abc')).status).toBe(400);
  });

  it('작성자 표시: 탈퇴는 nickname null·뱃지 없음, 밴·비수강생은 뱃지 없음, 남의 글은 isMine false', async () => {
    const comments = await json(await api(`/board/posts/${MOCK_POST_IDS.withComments}/comments`));
    comments.data.forEach((comment: unknown) => boardCommentSchema.parse(comment));
    const withdrawn = comments.data.find(
      (comment: { author: { withdrawn: boolean } }) => comment.author.withdrawn,
    );
    expect(withdrawn.author).toEqual({ nickname: null, badges: [], withdrawn: true, image: null });
    expect(withdrawn.isMine).toBe(false);

    expect(mockAuthors[MOCK_AUTHOR_IDS.banned]?.badges).toEqual([]);
    expect(mockAuthors[MOCK_AUTHOR_IDS.noBadge]?.badges).toEqual([]);

    const image = 'https://files.example.com/profile/a.webp';
    mockSession.me = { ...mockMes.ACTIVE_ME, image };
    const mine = await json(await api(`/board/posts/${MOCK_POST_IDS.mine}`));
    postDetailSchema.parse(mine.data);
    expect(mine.data.isMine).toBe(true);
    expect(mine.data.author.badges).toEqual(['FE 16기']);
    expect(mine.data.author.image).toBe(image);
  });

  it('밴 중이면 내 글의 뱃지도 사라지고, 비로그인은 isMine false', async () => {
    mockSession.me = mockMes.BANNED_FOREVER_ME;
    const banned = await json(await api(`/board/posts/${MOCK_POST_IDS.mine}`));
    expect(banned.data.author.badges).toEqual([]);

    mockSession.me = mockMes.GUEST;
    const guest = await json(await api(`/board/posts/${MOCK_POST_IDS.mine}`));
    expect(guest.data.isMine).toBe(false);
  });
});

describe('쓰기 권한', () => {
  it('비로그인 쓰기는 401 UNAUTHENTICATED, 읽기는 된다', async () => {
    mockSession.me = mockMes.GUEST;
    const response = await api('/board/posts', { method: 'POST', body: newPost });
    expect(response.status).toBe(401);
    expect((await json(response)).error.code).toBe('UNAUTHENTICATED');
    expect((await api('/board/posts')).status).toBe(200);
  });

  it('밴된 회원의 글·댓글 쓰기는 403 BANNED, 읽기는 된다', async () => {
    mockSession.me = mockMes.BANNED_UNTIL_DATE_ME;
    const post = await api('/board/posts', { method: 'POST', body: newPost });
    expect(post.status).toBe(403);
    expect((await json(post)).error).toEqual({
      code: 'BANNED',
      message: '커뮤니티 이용이 제한된 계정입니다.',
    });
    const comment = await api(`/board/posts/${MOCK_POST_IDS.mine}/comments`, {
      method: 'POST',
      body: { content: '댓글' },
    });
    expect(comment.status).toBe(403);
    expect((await api(`/board/posts/${MOCK_POST_IDS.mine}`)).status).toBe(200);
  });

  it('남의 글·댓글 수정·삭제는 403 FORBIDDEN', async () => {
    const patch = await api(`/board/posts/${MOCK_POST_IDS.withComments}`, {
      method: 'PATCH',
      body: newPost,
    });
    expect(patch.status).toBe(403);
    expect((await json(patch)).error.code).toBe('FORBIDDEN');
    expect(
      (await api(`/board/posts/${MOCK_POST_IDS.withComments}`, { method: 'DELETE' })).status,
    ).toBe(403);

    const comments = await json(await api(`/board/posts/${MOCK_POST_IDS.withComments}/comments`));
    const others = comments.data.find((comment: { isMine: boolean }) => !comment.isMine);
    expect((await api(`/board/comments/${others.id}`, { method: 'DELETE' })).status).toBe(403);
  });
});

describe('글·댓글 CRUD', () => {
  it('글 작성 201 → 목록 맨 앞, 수정 → updatedAt 변경, 삭제 → 404', async () => {
    const created = await api('/board/posts', { method: 'POST', body: newPost });
    expect(created.status).toBe(201);
    const { id } = (await json(created)).data;

    const list = await json(await api('/board/posts'));
    expect(list.data[0].id).toBe(id);
    expect(list.page.total).toBe(13);

    const patched = await api(`/board/posts/${id}`, {
      method: 'PATCH',
      body: { ...newPost, title: '수정한 제목' },
    });
    expect(patched.status).toBe(200);
    const detail = await json(await api(`/board/posts/${id}`));
    expect(detail.data.title).toBe('수정한 제목');
    expect(detail.data.isMine).toBe(true);

    const deleted = await api(`/board/posts/${id}`, { method: 'DELETE' });
    expect(await json(deleted)).toEqual({ data: { ok: true } });
    expect((await api(`/board/posts/${id}`)).status).toBe(404);
  });

  it('본문은 저장할 때 sanitize한다', async () => {
    const created = await json(
      await api('/board/posts', {
        method: 'POST',
        body: { ...newPost, contentHtml: '<p>본문<script>alert(1)</script></p>' },
      }),
    );
    const detail = await json(await api(`/board/posts/${created.data.id}`));
    expect(detail.data.contentHtml).toBe('<p>본문</p>');
  });

  it('길이 초과는 400 VALIDATION_ERROR + fields', async () => {
    const response = await api('/board/posts', {
      method: 'POST',
      body: { ...newPost, title: 'a'.repeat(101) },
    });
    expect(response.status).toBe(400);
    const { error } = await json(response);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.fields.title).toBeDefined();
  });

  it('이미지 6장은 400, 문구는 "이미지는 5장까지 첨부할 수 있습니다"', async () => {
    const imageKeys = Array.from({ length: 6 }, (_, index) => `temp/${index}.png`);
    const response = await api('/board/posts', { method: 'POST', body: { ...newPost, imageKeys } });
    expect(response.status).toBe(400);
    expect((await json(response)).error.fields.imageKeys).toBe(
      '이미지는 5장까지 첨부할 수 있습니다',
    );
  });

  it('올리지 않은 temp 키는 400 INVALID_UPLOAD', async () => {
    const response = await api('/board/posts', {
      method: 'POST',
      body: { ...newPost, imageKeys: ['temp/none.png'] },
    });
    expect(response.status).toBe(400);
    expect((await json(response)).error.code).toBe('INVALID_UPLOAD');
  });

  it('댓글 500자는 201, 501자는 400. 작성·삭제하면 댓글 수가 바뀐다', async () => {
    const path = `/board/posts/${MOCK_POST_IDS.withComments}`;
    const ok = await api(`${path}/comments`, {
      method: 'POST',
      body: { content: 'a'.repeat(500) },
    });
    expect(ok.status).toBe(201);
    const comment = (await json(ok)).data;
    boardCommentSchema.parse(comment);
    expect(comment.isMine).toBe(true);
    expect((await json(await api(path))).data.commentCount).toBe(4);

    const tooLong = await api(`${path}/comments`, {
      method: 'POST',
      body: { content: 'a'.repeat(501) },
    });
    expect(tooLong.status).toBe(400);

    const edited = await api(`/board/comments/${comment.id}`, {
      method: 'PATCH',
      body: { content: '고친 댓글' },
    });
    expect((await json(edited)).data.content).toBe('고친 댓글');

    await api(`/board/comments/${comment.id}`, { method: 'DELETE' });
    expect((await json(await api(path))).data.commentCount).toBe(3);
  });
});

describe('이미지 업로드 (12번 흐름)', () => {
  const R2 = 'https://cdn-dev.bims.kr';
  const image = { purpose: 'BOARD', fileName: 'a.png', mime: 'image/png', size: 1000 };

  beforeAll(() => vi.stubEnv('NEXT_PUBLIC_R2_PUBLIC_URL', R2));
  afterAll(() => vi.unstubAllEnvs());

  it('발급 → PUT → 글 저장하면 board/ 키로 옮기고 본문 주소도 바꾼다', async () => {
    const issued = (await json(await api('/uploads/member', { method: 'POST', body: image }))).data;
    expect(issued.key).toMatch(/^temp\/[\w-]+\.png$/);
    expect(issued.publicUrl).toBe(`${R2}/${issued.key}`);
    await fetch(issued.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: 'x',
    });

    const created = await json(
      await api('/board/posts', {
        method: 'POST',
        body: {
          ...newPost,
          contentHtml: `<p>본문</p><img src="${issued.publicUrl}">`,
          imageKeys: [issued.key],
        },
      }),
    );
    const detail = (await json(await api(`/board/posts/${created.data.id}`))).data;
    expect(detail.imageKeys).toHaveLength(1);
    expect(detail.imageKeys[0]).toMatch(/^board\/[\w-]+\.png$/);
    expect(detail.contentHtml).toContain(`src="${R2}/${detail.imageKeys[0]}"`);
  });

  it('형식·크기 초과는 400 VALIDATION_ERROR, 비로그인은 401', async () => {
    const exe = await api('/uploads/member', {
      method: 'POST',
      body: { ...image, fileName: 'a.exe', mime: 'application/x-msdownload' },
    });
    expect((await json(exe)).error.fields).toEqual({
      mime: 'jpg, png, webp, gif 이미지만 올릴 수 있습니다',
    });
    const big = await api('/uploads/member', {
      method: 'POST',
      body: { ...image, size: 5 * 1024 * 1024 + 1 },
    });
    expect((await json(big)).error.fields).toEqual({ size: '5MB 이하 이미지만 올릴 수 있습니다' });

    const portfolio = await api('/uploads/member', {
      method: 'POST',
      body: { ...image, purpose: 'PORTFOLIO' },
    });
    expect(portfolio.status).toBe(400);
    expect((await json(portfolio)).error.fields).toEqual({
      purpose: '이 화면에서 올릴 수 없는 파일 종류입니다.',
    });

    mockSession.me = mockMes.GUEST;
    expect((await api('/uploads/member', { method: 'POST', body: image })).status).toBe(401);
  });
});
