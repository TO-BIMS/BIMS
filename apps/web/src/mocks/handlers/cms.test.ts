import { setupServer } from 'msw/node';

import { cmsPostCardSchema, cmsPostDetailSchema } from '@/lib/schema/cms';
import { mockCmsPosts, resetCmsDb } from '@/mocks/data/cms';

import { cmsHandlers } from './cms';

// MSW CMS 핸들러가 09번 명세(API 스키마·완료 기준)대로 응답하는지 확인한다
const server = setupServer(...cmsHandlers);

const api = (path: string) => fetch(`${location.origin}/api${path}`);

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 테스트에서 응답 JSON 필드를 바로 읽는다
const json = async (response: Response) => (await response.json()) as Record<string, any>;

const idOf = (status: string) => mockCmsPosts.find((post) => post.status === status)!.id;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => resetCmsDb());
afterAll(() => server.close());

describe('GET /api/cms-posts', () => {
  it('게시된 인터뷰만 8개씩, publishedAt 내림차순, 카드 모양으로 준다', async () => {
    const first = await json(await api('/cms-posts?type=INTERVIEW'));
    expect(first.page).toEqual({ page: 1, limit: 8, total: 12, totalPages: 2 });
    expect(first.data).toHaveLength(8);
    first.data.forEach((item: unknown) => cmsPostCardSchema.strict().parse(item));
    const dates = first.data.map((item: { publishedAt: string }) => item.publishedAt);
    expect(dates).toEqual(dates.toSorted().reverse());

    const second = await json(await api('/cms-posts?type=INTERVIEW&page=2'));
    expect(second.data).toHaveLength(4);
  });

  it('DRAFT·HIDDEN은 목록에 나오지 않는다', async () => {
    const all = await json(await api('/cms-posts?type=INTERVIEW'));
    const next = await json(await api('/cms-posts?type=INTERVIEW&page=2'));
    const ids = [...all.data, ...next.data].map((item: { id: string }) => item.id);
    expect(ids).not.toContain(idOf('DRAFT'));
    expect(ids).not.toContain(idOf('HIDDEN'));
  });

  it('글이 없으면 빈 목록, limit 9 이상은 400', async () => {
    mockCmsPosts.splice(0, mockCmsPosts.length);
    const news = await json(await api('/cms-posts?type=NEWS'));
    expect(news.data).toEqual([]);
    expect((await api('/cms-posts?type=INTERVIEW&limit=9')).status).toBe(400);
  });

  it('뉴스는 게시된 글만, cohortBadge null, createdAt 30일 안이면 isNew true', async () => {
    const first = await json(await api('/cms-posts?type=NEWS'));
    expect(first.page).toEqual({ page: 1, limit: 8, total: 10, totalPages: 2 });
    first.data.forEach((item: unknown) => cmsPostCardSchema.strict().parse(item));
    expect(first.data.every((item: { type: string }) => item.type === 'NEWS')).toBe(true);
    expect(first.data.every((item: { cohortBadge: null }) => item.cohortBadge === null)).toBe(true);

    const day = 24 * 60 * 60 * 1000;
    for (const item of first.data as { publishedAt: string; isNew: boolean }[]) {
      // 가짜 데이터는 createdAt = publishedAt
      expect(item.isNew).toBe(Date.now() - Date.parse(item.publishedAt) < 30 * day);
    }
    expect(first.data.some((item: { isNew: boolean }) => item.isNew)).toBe(true);
    expect(first.data.some((item: { isNew: boolean }) => !item.isNew)).toBe(true);
  });

  it('q는 제목 부분 일치(대소문자 무시)로 거른다', async () => {
    const result = await json(await api('/cms-posts?type=NEWS&q=t%2Fo%20camp'));
    expect(result.data.length).toBeGreaterThan(0);
    expect(
      result.data.every((item: { title: string }) => item.title.toLowerCase().includes('t/o camp')),
    ).toBe(true);
    expect(result.page.total).toBe(result.data.length);
  });

  it('인터뷰의 isNew는 항상 false', async () => {
    const interviews = await json(await api('/cms-posts?type=INTERVIEW'));
    expect(interviews.data.every((item: { isNew: boolean }) => !item.isNew)).toBe(true);
  });
});

describe('GET /api/cms-posts/[id]', () => {
  it('게시된 글은 상세를 준다', async () => {
    const response = await api(`/cms-posts/${idOf('PUBLISHED')}`);
    expect(response.status).toBe(200);
    cmsPostDetailSchema.parse((await json(response)).data);
  });

  it('DRAFT·HIDDEN·없는 글은 404, 잘못된 id는 400', async () => {
    expect((await api(`/cms-posts/${idOf('DRAFT')}`)).status).toBe(404);
    expect((await api(`/cms-posts/${idOf('HIDDEN')}`)).status).toBe(404);
    expect((await api('/cms-posts/64d0000000000000000000ff')).status).toBe(404);
    expect((await api('/cms-posts/abc')).status).toBe(400);
  });
});
