// @vitest-environment node
import { CmsPost, getCohortBadges } from '@repo/db';
import { dataResponse, errorResponseSchema, pageResponse } from '@repo/db/schemas';
import { replaceImageKeysWithUrls } from '@repo/utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getPost } from '@/app/api/cms-posts/[id]/route';
import { GET as listPosts } from '@/app/api/cms-posts/route';
import { HOME_INTERVIEW_COUNT, HOME_NEWS_COUNT } from '@/lib/constants';
import { cmsPostCardSchema, cmsPostDetailSchema } from '@/lib/schema/cms';

const BASE = 'https://cdn-dev.bims.kr';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/storage', () => ({
  publicUrl: (key: string) => `${BASE}/${key}`,
  toDisplayHtml: (html: string) => replaceImageKeysWithUrls(html, BASE),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  getCohortBadges: vi.fn(),
  CmsPost: { find: vi.fn(), findOne: vi.fn(), countDocuments: vi.fn() },
}));

const POST_ID = 'cccccccccccccccccccccccc';
const COHORT_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const NOW = new Date('2026-12-16T00:00:00.000Z');
const DAY_MS = 24 * 60 * 60 * 1000;

const chain = { sort: vi.fn(), skip: vi.fn(), limit: vi.fn(), lean: vi.fn() };

const newsDoc = (overrides: Record<string, unknown> = {}) => ({
  _id: POST_ID,
  type: 'NEWS',
  title: '뉴스',
  contentHtml: '<h2>제목</h2><p>A &amp; B</p><p><img src="cms/a.png"></p>',
  thumbnailKey: 'cms/thumb.webp',
  imageKeys: ['cms/a.png'],
  status: 'PUBLISHED',
  publishedAt: NOW,
  createdAt: NOW,
  authorId: 'bbbbbbbbbbbbbbbbbbbbbbbb',
  ...overrides,
});
const interviewDoc = (overrides: Record<string, unknown> = {}) =>
  newsDoc({ type: 'INTERVIEW', cohortId: COHORT_ID, ...overrides });

const list = (query: string) =>
  listPosts(new Request(`http://localhost/api/cms-posts?${query}`), {
    params: Promise.resolve({}),
  });
const detail = (id = POST_ID) =>
  getPost(new Request(`http://localhost/api/cms-posts/${id}`), { params: Promise.resolve({ id }) });
const listOf = async (response: Response) =>
  pageResponse(cmsPostCardSchema).parse(await response.json());
const errorOf = async (response: Response) =>
  errorResponseSchema.parse(await response.json()).error;
const listFilter = () => vi.mocked(CmsPost.find).mock.calls[0]?.[0];

const mockList = (docs: unknown[], total = docs.length) => {
  chain.lean.mockResolvedValue(docs);
  vi.mocked(CmsPost.countDocuments).mockResolvedValue(total);
};
const mockDetail = (doc: unknown) =>
  vi.mocked(CmsPost.findOne).mockReturnValue({ lean: async () => doc } as never);

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  chain.sort.mockReturnValue(chain);
  chain.skip.mockReturnValue(chain);
  chain.limit.mockReturnValue(chain);
  vi.mocked(CmsPost.find).mockReturnValue(chain as never);
  vi.mocked(getCohortBadges).mockResolvedValue(new Map([[COHORT_ID, 'FE 16']]));
  mockList([newsDoc()]);
});
afterEach(() => vi.useRealTimers());

describe('GET /api/cms-posts', () => {
  it('페이지당 8개, 게시 중인 같은 type만 publishedAt 내림차순', async () => {
    mockList([newsDoc()], 9);
    const response = await list('type=NEWS&page=2');
    expect(response.status).toBe(200);
    expect((await listOf(response)).page).toEqual({ page: 2, limit: 8, total: 9, totalPages: 2 });
    expect(listFilter()).toEqual({ type: 'NEWS', status: 'PUBLISHED' });
    expect(CmsPost.countDocuments).toHaveBeenCalledWith({ type: 'NEWS', status: 'PUBLISHED' });
    expect(chain.sort).toHaveBeenCalledWith({ publishedAt: -1, _id: -1 });
    expect(chain.skip).toHaveBeenCalledWith(8);
    expect(chain.limit).toHaveBeenCalledWith(8);
  });

  it.each([
    ['NEWS', HOME_NEWS_COUNT],
    ['INTERVIEW', HOME_INTERVIEW_COUNT],
  ])('메인 홈 %s 최신 %i개는 limit으로 1쪽만', async (type, limit) => {
    await list(`type=${type}&page=1&limit=${limit}`);
    expect(chain.skip).toHaveBeenCalledWith(0);
    expect(chain.limit).toHaveBeenCalledWith(limit);
  });

  it('글이 없으면 빈 목록', async () => {
    mockList([]);
    expect(await listOf(await list('type=NEWS'))).toEqual({
      data: [],
      page: { page: 1, limit: 8, total: 0, totalPages: 0 },
    });
  });

  it.each([
    ['limit', 'type=NEWS&limit=9'],
    ['type', 'page=1'],
    ['q', `type=NEWS&q=${'a'.repeat(51)}`],
  ])('%s가 규칙 밖이면 400', async (field, query) => {
    const response = await list(query);
    expect(response.status).toBe(400);
    const error = await errorOf(response);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.fields).toHaveProperty(field);
  });

  it('q는 게시 중인 글 제목에서 대소문자 무시, 정규식 특수문자는 글자로 찾는다', async () => {
    await list(`type=NEWS&q=${encodeURIComponent('C++ (1)')}`);
    expect(listFilter()).toEqual({
      type: 'NEWS',
      status: 'PUBLISHED',
      title: { $regex: 'C\\+\\+ \\(1\\)', $options: 'i' },
    });
  });

  it('인터뷰 cohortBadge는 "FE 16", 뉴스와 기수를 찾을 수 없는 인터뷰는 null', async () => {
    mockList([interviewDoc(), interviewDoc({ cohortId: 'ffffffffffffffffffffffff' }), newsDoc()]);
    const { data } = await listOf(await list('type=INTERVIEW'));
    expect(data.map((post) => post.cohortBadge)).toEqual(['FE 16', null, null]);
    expect(getCohortBadges).toHaveBeenCalledTimes(1);
  });

  it('뉴스 isNew는 publishedAt부터 30일 안이면 true, 30일이 지나면 false. 인터뷰는 항상 false', async () => {
    const limit = NOW.getTime() - 30 * DAY_MS;
    mockList([
      newsDoc({ publishedAt: new Date(limit + 1) }),
      newsDoc({ publishedAt: new Date(limit) }),
      interviewDoc(),
    ]);
    const { data } = await listOf(await list('type=NEWS'));
    expect(data.map((post) => post.isNew)).toEqual([true, false, false]);
  });

  it('40일 전에 만들고 오늘 게시한 뉴스는 isNew true', async () => {
    mockList([newsDoc({ createdAt: new Date(NOW.getTime() - 40 * DAY_MS) })]);
    const { data } = await listOf(await list('type=NEWS'));
    expect(data[0]?.isNew).toBe(true);
  });

  it('excerpt는 문단 사이를 띄우고 문자를 되돌린다. 100자를 넘으면 …를 붙인다', async () => {
    mockList([
      newsDoc(),
      newsDoc({ contentHtml: `<p>${'가'.repeat(100)}</p>` }),
      newsDoc({ contentHtml: `<p>${'😀'.repeat(101)}</p>` }),
    ]);
    const { data } = await listOf(await list('type=NEWS'));
    expect(data.map((post) => post.excerpt)).toEqual([
      '제목 A & B',
      '가'.repeat(100),
      `${'😀'.repeat(100)}…`,
    ]);
  });

  it('썸네일은 공개 주소로 바꾸고 없으면 null. 본문·작성자는 내보내지 않는다', async () => {
    mockList([newsDoc(), newsDoc({ thumbnailKey: undefined })]);
    const body = await (await list('type=NEWS')).json();
    expect(body.data[0].thumbnailUrl).toBe(`${BASE}/cms/thumb.webp`);
    expect(body.data[1].thumbnailUrl).toBeNull();
    expect(body.data[0]).not.toHaveProperty('contentHtml');
    expect(body.data[0]).not.toHaveProperty('authorId');
  });
});

describe('GET /api/cms-posts/[id]', () => {
  it('본문 이미지 키를 공개 주소로 바꿔 돌려준다', async () => {
    mockDetail(interviewDoc());
    const response = await detail();
    expect(response.status).toBe(200);
    const { data } = dataResponse(cmsPostDetailSchema).parse(await response.json());
    expect(data.contentHtml).toContain(`src="${BASE}/cms/a.png"`);
    expect(data.cohortBadge).toBe('FE 16');
  });

  it('HIDDEN·DRAFT·없는 글은 404', async () => {
    mockDetail(null);
    const response = await detail();
    expect(response.status).toBe(404);
    expect(await errorOf(response)).toMatchObject({
      code: 'NOT_FOUND',
      message: '대상을 찾을 수 없습니다.',
    });
    expect(CmsPost.findOne).toHaveBeenCalledWith({ _id: POST_ID, status: 'PUBLISHED' });
  });

  it('id 형식이 틀리면 400', async () => {
    expect((await detail('abc')).status).toBe(400);
  });
});
