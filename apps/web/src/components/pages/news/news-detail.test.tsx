import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { mockCmsPosts, resetCmsDb } from '@/mocks/data/cms';
import { cmsHandlers } from '@/mocks/handlers/cms';

import { NewsDetail } from './news-detail';

// 게시된 뉴스는 그리고, 없는 글(404)·뉴스가 아닌 글은 notFound()로 보내는지 확인한다. 데이터는 MSW 핸들러가 준다
const notFound = vi.fn();

vi.mock('next/navigation', () => ({ notFound: () => notFound() }));

const server = setupServer(...cmsHandlers);
let container: HTMLDivElement;
let root: Root;

const idOf = (type: string, status: string) =>
  mockCmsPosts.find((post) => post.type === type && post.status === status)!.id;

const renderDetail = async (postId: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <NewsDetail postId={postId} />
      </QueryClientProvider>,
    );
  });
};

beforeAll(() => {
  // React에 테스트 환경임을 알려 act 경고를 끈다
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  server.listen({ onUnhandledFrame: 'error' });
});
beforeEach(() => {
  resetCmsDb();
  notFound.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
afterAll(() => server.close());

describe('NewsDetail', () => {
  it('게시된 뉴스는 제목과 본문을 그린다', async () => {
    const post = mockCmsPosts.find((item) => item.type === 'NEWS' && item.status === 'PUBLISHED')!;
    await renderDetail(post.id);
    await vi.waitFor(() => expect(container.querySelector('h1')?.textContent).toBe(post.title));
    expect(container.querySelector('article h2')).not.toBeNull();
    expect(notFound).not.toHaveBeenCalled();
  });

  it('30일 안의 뉴스는 NEW를 그리고, 지난 뉴스는 그리지 않는다', async () => {
    const news = mockCmsPosts.filter((item) => item.type === 'NEWS' && item.status === 'PUBLISHED');
    // 가짜 데이터는 최신순이고 5일 간격이라 첫 글은 오늘, 마지막 글은 30일이 지났다
    const latest = news[0]!;
    const oldest = news.at(-1)!;

    // 제목 위 "NEWS" 라벨과 헷갈리지 않게 글자가 정확히 NEW인 요소만 센다
    const hasNewBadge = () =>
      [...container.querySelectorAll('article span')].some((el) => el.textContent === 'NEW');

    await renderDetail(latest.id);
    await vi.waitFor(() => expect(container.querySelector('h1')?.textContent).toBe(latest.title));
    expect(hasNewBadge()).toBe(true);

    await renderDetail(oldest.id);
    await vi.waitFor(() => expect(container.querySelector('h1')?.textContent).toBe(oldest.title));
    expect(hasNewBadge()).toBe(false);
  });

  it('DRAFT 뉴스(404)는 notFound()', async () => {
    await renderDetail(idOf('NEWS', 'DRAFT'));
    await vi.waitFor(() => expect(notFound).toHaveBeenCalled());
  });

  it('인터뷰 id로 들어오면 notFound()', async () => {
    await renderDetail(idOf('INTERVIEW', 'PUBLISHED'));
    await vi.waitFor(() => expect(notFound).toHaveBeenCalled());
  });
});
