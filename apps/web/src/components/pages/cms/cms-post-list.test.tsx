import type { CmsPostType } from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http } from 'msw';
import { setupServer } from 'msw/node';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { resetCmsDb } from '@/mocks/data/cms';
import { cmsHandlers } from '@/mocks/handlers/cms';
import { errorResponse } from '@/mocks/utils';

import { CmsPostList } from './cms-post-list';

// 잘못된 page 값을 1쪽으로 바꾸고 주소도 고치는 분기, NEW 뱃지 표시를 확인한다. 데이터는 MSW 핸들러가 준다
const replace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn(), prefetch: vi.fn() }),
}));

const server = setupServer(...cmsHandlers);
let container: HTMLDivElement;
let root: Root;

const renderList = async (type: CmsPostType, rawPage: string | null, q = '') => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <CmsPostList type={type} rawPage={rawPage} q={q} />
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
  replace.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  server.resetHandlers();
});
afterAll(() => server.close());

describe('CmsPostList 에러', () => {
  it('서버 에러 문구(message)를 그대로 보여 준다', async () => {
    const message = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
    server.use(http.get('/api/cms-posts', () => errorResponse(500, 'INTERNAL', message)));
    await renderList('NEWS', null);
    await vi.waitFor(() =>
      expect(container.querySelector('[role="alert"]')?.textContent).toContain(message),
    );
    expect(container.textContent).not.toContain('뉴스를 불러오지 못했습니다.');
  });
});

describe.each([
  { type: 'INTERVIEW', path: '/interviews' },
  { type: 'NEWS', path: '/news' },
] as const)('CmsPostList $type 쪽 번호', ({ type, path }) => {
  it.each(['99', '0', 'abc', '1.5'])(
    'page=%s처럼 없는 쪽이면 1쪽 주소로 한 번 바꾼다',
    async (query) => {
      await renderList(type, query);
      await vi.waitFor(() => expect(replace).toHaveBeenCalledWith(path));
      expect(replace).toHaveBeenCalledTimes(1);
    },
  );

  it.each([null, '1', '2'])(
    'page=%s처럼 있는 쪽이면 주소를 바꾸지 않고 카드를 그린다',
    async (query) => {
      await renderList(type, query);
      await vi.waitFor(() => expect(container.querySelectorAll('li').length).toBeGreaterThan(0));
      expect(replace).not.toHaveBeenCalled();
    },
  );
});

describe('CmsPostList 검색', () => {
  it('제목에 검색어가 들어간 글만 그린다', async () => {
    await renderList('NEWS', null, '안내');
    await vi.waitFor(() => expect(container.querySelectorAll('li').length).toBeGreaterThan(0));
    const titles = [...container.querySelectorAll('li p')].map((p) => p.textContent);
    expect(titles.every((title) => title?.includes('안내'))).toBe(true);
  });

  it('결과가 없으면 "검색 결과가 없습니다."와 전체 목록 링크를 보여 준다', async () => {
    await renderList('NEWS', null, '없는검색어');
    await vi.waitFor(() => expect(container.textContent).toContain('검색 결과가 없습니다.'));
    expect(container.querySelector('a[href="/news"]')?.textContent).toBe('전체 목록 보기');
    expect(container.textContent).not.toContain('아직 작성된 글이 없습니다.');
  });

  it('검색 중 없는 쪽이면 q를 남긴 1쪽 주소로 바꾼다', async () => {
    await renderList('NEWS', '99', '안내');
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/news?q=%EC%95%88%EB%82%B4'));
  });
});

describe('CmsPostList NEW 뱃지', () => {
  it('isNew인 카드에만 NEW를 그린다', async () => {
    await renderList('NEWS', null);
    await vi.waitFor(() => expect(container.querySelectorAll('li').length).toBe(8));
    const cards = [...container.querySelectorAll('li')];
    const withNew = cards.filter((card) => card.textContent?.includes('NEW'));
    // 가짜 데이터: 1쪽 8개 중 30일 안의 게시글은 5개
    expect(withNew).toHaveLength(5);
  });
});
