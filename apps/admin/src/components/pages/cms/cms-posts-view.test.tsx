import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { redirect } from 'next/navigation';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { deleteCmsPost, getCmsPosts } from '@/api/cms';
import type { AdminCmsPostListItem, AdminCmsPostListQuery } from '@/lib/schema/cms';

import { CmsPostsView } from './cms-posts-view';

vi.mock('@/api/cms', () => ({ getCmsPosts: vi.fn(), deleteCmsPost: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  useSearchParams: () => new URLSearchParams('type=NEWS&page=2'),
}));

const POST: AdminCmsPostListItem = {
  id: 'post-1',
  type: 'NEWS',
  title: '12월 설명회 안내',
  status: 'DRAFT',
  thumbnailUrl: null,
  publishedAt: null,
  updatedAt: '2026-12-11T01:00:00.000Z',
  author: { id: 'admin-1', name: '이수진' },
  cohortBadge: null,
};

let container: HTMLDivElement;
let root: Root;

/** 서버가 posts를 돌려준다고 정하고 화면을 그린다 */
const renderView = async (
  posts: AdminCmsPostListItem[],
  query: AdminCmsPostListQuery = {},
  page = { page: 1, limit: 20, total: posts.length, totalPages: 1 },
) => {
  vi.mocked(getCmsPosts).mockResolvedValue({
    data: posts,
    page,
  });
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <CmsPostsView query={{ ...query, type: 'NEWS' }} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.textContent).not.toContain('불러오는 중'));
};

const clickButton = (parent: ParentNode, name: string) =>
  act(async () =>
    [...parent.querySelectorAll('button')].find(({ textContent }) => textContent === name)?.click(),
  );

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal = vi.fn();
});
beforeEach(() => {
  vi.clearAllMocks();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('CmsPostsView (09번, ADM-14)', () => {
  it('글이 없으면 빈 목록 문구를 보인다', async () => {
    await renderView([]);
    expect(container.textContent).toContain('아직 작성된 글이 없습니다.');
  });

  it('검색 결과가 없으면 "검색 결과가 없습니다."를 보인다', async () => {
    await renderView([], { q: '없는 제목' });
    expect(container.textContent).toContain('검색 결과가 없습니다.');
  });

  it('마지막 쪽의 글을 다 지웠으면 조건을 유지한 앞쪽으로 보낸다', async () => {
    await renderView([], { page: 2 }, { page: 2, limit: 20, total: 20, totalPages: 1 });
    expect(redirect).toHaveBeenCalledWith('/cms/posts?type=NEWS&page=1');
  });

  it('확인창에서 취소하면 글을 지우지 않는다', async () => {
    await renderView([POST]);
    await clickButton(container, '삭제');
    await clickButton(document.querySelector('dialog')!, '취소');
    expect(deleteCmsPost).not.toHaveBeenCalled();
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('확인창에서 삭제하면 그 글을 지우고 목록을 다시 받는다', async () => {
    vi.mocked(deleteCmsPost).mockResolvedValue({ ok: true });
    await renderView([POST]);
    await clickButton(container, '삭제');
    await clickButton(document.querySelector('dialog')!, '삭제');
    expect(deleteCmsPost).toHaveBeenCalledWith('post-1');
    await vi.waitFor(() => expect(getCmsPosts).toHaveBeenCalledTimes(2));
  });

  it('삭제에 실패하면 확인창에 이유를 보이고, 다시 열면 지운다', async () => {
    vi.mocked(deleteCmsPost).mockRejectedValue(new Error('대상을 찾을 수 없습니다.'));
    await renderView([POST]);
    await clickButton(container, '삭제');
    await clickButton(document.querySelector('dialog')!, '삭제');
    await vi.waitFor(() =>
      expect(document.querySelector('dialog')?.textContent).toContain('대상을 찾을 수 없습니다.'),
    );

    await clickButton(document.querySelector('dialog')!, '취소');
    await clickButton(container, '삭제');
    expect(document.querySelector('dialog')?.textContent).not.toContain('대상을 찾을 수 없습니다.');
  });
});
