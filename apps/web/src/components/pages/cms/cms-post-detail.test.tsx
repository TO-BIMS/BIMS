import type { CmsPostType } from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { mockCmsPosts, resetCmsDb } from '@/mocks/data/cms';
import { cmsHandlers } from '@/mocks/handlers/cms';

import { CmsPostDetail } from './cms-post-detail';

// 게시된 글은 그리고, 조회가 실패하면 오류 문구를 보여 주는지 확인한다. 데이터는 MSW 핸들러가 준다
// 없는 글·종류가 다른 글의 404는 page가 서버에서 처리한다
const server = setupServer(...cmsHandlers);
let container: HTMLDivElement;
let root: Root;

const renderDetail = async (type: CmsPostType, postId: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <CmsPostDetail type={type} postId={postId} />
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
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
afterAll(() => server.close());

describe('CmsPostDetail', () => {
  it('게시된 뉴스는 제목과 본문을 그린다', async () => {
    const post = mockCmsPosts.find((item) => item.type === 'NEWS' && item.status === 'PUBLISHED')!;
    await renderDetail('NEWS', post.id);
    await vi.waitFor(() => expect(container.querySelector('h1')?.textContent).toBe(post.title));
    expect(container.querySelector('article h2')).not.toBeNull();
  });

  it('본문에 섞인 스크립트와 이벤트 속성은 그리지 않는다', async () => {
    const post = mockCmsPosts.find((item) => item.type === 'NEWS' && item.status === 'PUBLISHED')!;
    post.contentHtml = '<h2>소식</h2><script>alert(1)</script><img src="x" onerror="alert(1)">';
    await renderDetail('NEWS', post.id);
    await vi.waitFor(() => expect(container.querySelector('article h2')).not.toBeNull());
    expect(container.querySelector('article script, article [onerror]')).toBeNull();
  });

  it('30일 안의 뉴스는 NEW를 그리고, 지난 뉴스는 그리지 않는다', async () => {
    const news = mockCmsPosts.filter((item) => item.type === 'NEWS' && item.status === 'PUBLISHED');
    // 가짜 데이터는 최신순이고 5일 간격이라 첫 글은 오늘, 마지막 글은 30일이 지났다
    const latest = news[0]!;
    const oldest = news.at(-1)!;

    // 제목 위 "NEWS" 라벨과 헷갈리지 않게 글자가 정확히 NEW인 요소만 센다
    const hasNewBadge = () =>
      [...container.querySelectorAll('article span')].some((el) => el.textContent === 'NEW');

    await renderDetail('NEWS', latest.id);
    await vi.waitFor(() => expect(container.querySelector('h1')?.textContent).toBe(latest.title));
    expect(hasNewBadge()).toBe(true);

    await renderDetail('NEWS', oldest.id);
    await vi.waitFor(() => expect(container.querySelector('h1')?.textContent).toBe(oldest.title));
    expect(hasNewBadge()).toBe(false);
  });

  it('조회가 실패하면(DRAFT 뉴스 404) 다시 시도 화면을 그린다', async () => {
    const draft = mockCmsPosts.find((item) => item.type === 'NEWS' && item.status === 'DRAFT')!;
    await renderDetail('NEWS', draft.id);
    await vi.waitFor(() =>
      expect(container.querySelector('[role="alert"]')?.textContent).toContain('다시 시도'),
    );
  });

  it('게시된 후기는 제목과 기수 뱃지를 그린다', async () => {
    const post = mockCmsPosts.find(
      (item) => item.type === 'INTERVIEW' && item.status === 'PUBLISHED',
    )!;
    await renderDetail('INTERVIEW', post.id);
    await vi.waitFor(() => expect(container.querySelector('h1')?.textContent).toBe(post.title));
    expect(container.querySelector('article span')?.textContent).toMatch(/^(FE|BE|AI) \d+$/);
  });
});
