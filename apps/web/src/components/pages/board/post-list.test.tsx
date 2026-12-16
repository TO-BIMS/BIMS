import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { boardDb, resetBoardDb } from '@/mocks/data/board';
import { boardHandlers } from '@/mocks/handlers/board';
import { meHandlers } from '@/mocks/handlers/me';

import { PostList } from './post-list';

// 목록 디자인의 번호 열(전체 글 수에서 거꾸로 셈)과 제목 옆 [댓글 수]를 확인한다. 데이터는 MSW 핸들러가 준다
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
}));

const server = setupServer(...boardHandlers, ...meHandlers);
let container: HTMLDivElement;
let root: Root;

const renderList = async (rawPage: string | null) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <PostList rawPage={rawPage} rawQuery="" />
      </QueryClientProvider>,
    );
  });
  await vi.waitFor(() => expect(container.querySelectorAll('li')).not.toHaveLength(0));
};

// 각 줄의 번호 칸(첫 번째 자식) 글자
const rowNumbers = () =>
  [...container.querySelectorAll('li a')].map((link) =>
    Number(link.firstElementChild?.textContent),
  );

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  server.listen({ onUnhandledFrame: 'error' });
});
beforeEach(() => {
  resetBoardDb();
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

describe('PostList 번호 열', () => {
  it('1쪽 첫 줄은 전체 글 수이고 한 줄마다 1씩 줄어든다', async () => {
    const total = boardDb.posts.filter((post) => !post.hidden && !post.deleted).length;
    await renderList(null);
    const numbers = rowNumbers();
    expect(numbers[0]).toBe(total);
    expect(numbers).toEqual(numbers.map((_, index) => total - index));
  });

  it('2쪽 첫 줄은 전체 글 수 - 10', async () => {
    const total = boardDb.posts.filter((post) => !post.hidden && !post.deleted).length;
    await renderList('2');
    expect(rowNumbers()[0]).toBe(total - 10);
  });
});

describe('PostList 댓글 수', () => {
  it('댓글이 있는 글만 제목 옆에 [n]을 보여 준다', async () => {
    await renderList(null);
    const counts = [...container.querySelectorAll('[aria-label^="댓글 "]')].map(
      (element) => element.textContent,
    );
    expect(counts.length).toBeGreaterThan(0);
    for (const text of counts) expect(text).toMatch(/^\[[1-9]\d*\]$/);
  });
});
