import { apiErrors } from '@repo/api';
import type { ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { requirePageAccess } from '@/lib/auth';
import { getAdminPostDetail } from '@/lib/server/board';

import CmsBoardDetailPage from './page';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@/lib/server/board', () => ({ getAdminPostDetail: vi.fn() }));
vi.mock('@/components/pages/board', () => ({ PostContentView: () => null }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  HydrationBoundary: ({ children }: { children: ReactNode }) => children,
}));

const id = '64b0000000000000000000c1';
const commentId = '64b0000000000000000000d1';

const open = (searchParams: Record<string, string>, postId = id): Promise<ReactElement> =>
  CmsBoardDetailPage({
    params: Promise.resolve({ id: postId }),
    searchParams: Promise.resolve(searchParams),
  });
const getListHref = async (searchParams: Record<string, string>) => {
  const html = renderToStaticMarkup(await open(searchParams));
  return /href="([^"]*)"/.exec(html)?.[1]?.replaceAll('&amp;', '&');
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getAdminPostDetail).mockResolvedValue({ comments: [{ id: commentId }] } as never);
});

describe('게시판 상세 페이지 /cms/board/detail/[id] (10번)', () => {
  it('"목록으로"는 보던 탭과 조건으로, 바로 들어왔으면 그 탭으로 간다', async () => {
    expect(await getListHref({ list: 'tab=reports&page=2' })).toBe('/cms/board?tab=reports&page=2');
    expect(await getListHref({})).toBe('/cms/board?tab=posts');
    expect(await getListHref({ commentId })).toBe('/cms/board?tab=comments');
  });

  it('없는 글, 틀린 id, 그 글에 없는 댓글은 404다', async () => {
    await expect(open({ commentId: '64b0000000000000000000ff' })).rejects.toThrow('404');
    await expect(open({}, 'wrong')).rejects.toThrow('404');
    vi.mocked(getAdminPostDetail).mockRejectedValue(apiErrors.notFound());
    await expect(open({})).rejects.toThrow('404');
  });

  it('BOARD 권한이 없으면 글을 조회하지 않는다', async () => {
    vi.mocked(requirePageAccess).mockRejectedValue(new Error('이동 /'));
    await expect(open({})).rejects.toThrow('이동 /');
    expect(requirePageAccess).toHaveBeenCalledWith('BOARD');
    expect(getAdminPostDetail).not.toHaveBeenCalled();
  });
});
