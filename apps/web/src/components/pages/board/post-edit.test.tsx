import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { updatePost } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';
import type { PostDetail } from '@/lib/schema/board';

import { PostEdit } from './post-edit';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/api/board', () => ({ getPost: vi.fn(), updatePost: vi.fn() }));

const oldPost = {
  id: 'post-1',
  title: '옛 제목',
  contentHtml: '<p>옛 본문</p>',
  imageKeys: [],
} as unknown as PostDetail;
const newPost = { ...oldPost, title: '새 제목', contentHtml: '<p>새 본문</p>' };

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.mocked(updatePost).mockReset().mockResolvedValue({ id: 'post-1' });
  // 앱의 QueryProvider와 같은 값
  queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60 * 1000 } } });
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

const wait = () => act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
const title = () => container.querySelector<HTMLInputElement>('[name="title"]')!;
const content = () => container.querySelector('.ProseMirror')?.textContent;
/** 다른 화면에서 받아 둔 옛 글이 캐시에 있고, 이 화면의 서버는 serverPost를 넘긴다 */
const open = async (serverPost: PostDetail) => {
  queryClient.setQueryData(postKeys.detail('post-1'), oldPost, { updatedAt: Date.now() - 1000 });
  const server = new QueryClient();
  server.setQueryData(postKeys.detail('post-1'), serverPost);
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <HydrationBoundary state={dehydrate(server)}>
          <PostEdit postId="post-1" />
        </HydrationBoundary>
      </QueryClientProvider>,
    ),
  );
  await wait();
};
const typeTitle = (value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(title(), value);
    title().dispatchEvent(new Event('input', { bubbles: true }));
  });
const isLeaveBlocked = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

describe('글 수정 폼의 값', () => {
  it('캐시에 옛 글이 있어도 서버가 넘긴 새 글을 보여 준다', async () => {
    await open(newPost);
    expect(title().value).toBe('새 제목');
    expect(content()).toBe('새 본문');
    expect(isLeaveBlocked()).toBe(false);
  });

  it('제목을 고치던 중 새 글이 오면 제목은 두고 본문만 바꾸며, 저장하면 새 본문을 보낸다', async () => {
    await open(oldPost);
    await typeTitle('고치던 제목');
    await act(async () => queryClient.setQueryData(postKeys.detail('post-1'), newPost));
    await wait();
    expect(title().value).toBe('고치던 제목');
    expect(content()).toBe('새 본문');
    expect(isLeaveBlocked()).toBe(true);

    await act(async () =>
      container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click(),
    );
    await wait();
    expect(vi.mocked(updatePost).mock.calls).toEqual([
      ['post-1', { title: '고치던 제목', contentHtml: '<p>새 본문</p>', imageKeys: [] }],
    ]);
  });
});
