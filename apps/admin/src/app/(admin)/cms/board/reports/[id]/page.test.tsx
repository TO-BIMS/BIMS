import { apiErrors } from '@repo/api';
import type { ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { requirePageAccess } from '@/lib/auth';
import { getAdminPostDetail, getAdminReport } from '@/lib/server/board';

import CmsBoardReportPage from './page';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@/lib/server/board', () => ({
  getAdminPostDetail: vi.fn(),
  getAdminReport: vi.fn(),
}));
vi.mock('@/components/pages/board', () => ({ ReportReviewView: () => null }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  HydrationBoundary: ({ children }: { children: ReactNode }) => children,
}));

const id = '64b0000000000000000000b1';
const postId = '64b0000000000000000000c1';

const open = (searchParams: Record<string, string>, reportId = id): Promise<ReactElement> =>
  CmsBoardReportPage({
    params: Promise.resolve({ id: reportId }),
    searchParams: Promise.resolve(searchParams),
  });
const getListHref = async (searchParams: Record<string, string>) => {
  const html = renderToStaticMarkup(await open(searchParams));
  return /href="([^"]*)"/.exec(html)?.[1]?.replaceAll('&amp;', '&');
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getAdminReport).mockResolvedValue({
    post: { id: postId },
    targetState: 'HIDDEN',
  } as never);
  vi.mocked(getAdminPostDetail).mockResolvedValue({} as never);
});

describe('신고 검토 페이지 /cms/board/reports/[id] (10번)', () => {
  it('"목록으로"는 보던 조건으로, 바로 들어왔으면 신고 탭으로 간다', async () => {
    expect(await getListHref({ list: 'tab=reports&page=2' })).toBe('/cms/board?tab=reports&page=2');
    expect(await getListHref({})).toBe('/cms/board?tab=reports');
  });

  it('없는 신고와 틀린 id는 404다', async () => {
    await expect(open({}, 'wrong')).rejects.toThrow('404');
    vi.mocked(getAdminReport).mockRejectedValue(apiErrors.notFound());
    await expect(open({})).rejects.toThrow('404');
  });

  it('글은 삭제되지 않았을 때만 조회한다', async () => {
    await open({});
    expect(getAdminPostDetail).toHaveBeenCalledWith(postId);

    vi.mocked(getAdminPostDetail).mockClear();
    vi.mocked(getAdminReport).mockResolvedValue({
      post: { id: postId },
      targetState: 'DELETED',
    } as never);
    await open({});
    expect(getAdminPostDetail).not.toHaveBeenCalled();
  });

  it('BOARD 권한이 없으면 신고를 조회하지 않는다', async () => {
    vi.mocked(requirePageAccess).mockRejectedValue(new Error('이동 /'));
    await expect(open({})).rejects.toThrow('이동 /');
    expect(requirePageAccess).toHaveBeenCalledWith('BOARD');
    expect(getAdminReport).not.toHaveBeenCalled();
  });
});
