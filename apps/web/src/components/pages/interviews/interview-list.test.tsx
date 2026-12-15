import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { resetCmsDb } from '@/mocks/data/cms';
import { cmsHandlers } from '@/mocks/handlers/cms';

import { InterviewList } from './interview-list';

// 잘못된 page 값을 1쪽으로 바꾸고 주소도 고치는 분기를 확인한다. 데이터는 MSW 핸들러가 준다
const replace = vi.fn();
let searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => searchParams,
}));

const server = setupServer(...cmsHandlers);
let container: HTMLDivElement;
let root: Root;

const renderList = async (query: string) => {
  searchParams = new URLSearchParams(query);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <InterviewList />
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
});
afterAll(() => server.close());

describe('InterviewList 쪽 번호', () => {
  it.each(['page=99', 'page=0', 'page=abc', 'page=1.5'])(
    '%s처럼 없는 쪽이면 1쪽 주소로 한 번 바꾼다',
    async (query) => {
      await renderList(query);
      await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/interviews'));
      expect(replace).toHaveBeenCalledTimes(1);
    },
  );

  it.each(['', 'page=1', 'page=2'])(
    '%s처럼 있는 쪽이면 주소를 바꾸지 않고 카드를 그린다',
    async (query) => {
      await renderList(query);
      await vi.waitFor(() => expect(container.querySelectorAll('li').length).toBeGreaterThan(0));
      expect(replace).not.toHaveBeenCalled();
    },
  );
});
