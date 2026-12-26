import { apiErrors } from '@repo/api';
import type { ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { requirePageAccess } from '@/lib/auth';
import { findApplication, listApplications } from '@/lib/server/applications';

import ApplicationDetailPage from './[id]/page';
import ApplicationsPage from './page';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@/lib/server/applications', () => ({
  findApplication: vi.fn(),
  listApplications: vi.fn(),
  toDetail: vi.fn(async (doc: unknown) => doc),
}));
vi.mock('@/lib/server/cohorts', () => ({ listAdminCohorts: vi.fn(async () => []) }));
vi.mock('@/components/pages/applications', () => ({
  ApplicationDetail: () => null,
  ApplicationFilters: () => null,
  ApplicationsView: () => null,
}));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  HydrationBoundary: ({ children }: { children: ReactNode }) => children,
}));

const id = '64b0000000000000000000a1';
const openList = (searchParams: Record<string, string>) =>
  ApplicationsPage({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) });
const openDetail = (
  searchParams: Record<string, string> = {},
  applicationId = id,
): Promise<ReactElement> =>
  ApplicationDetailPage({
    params: Promise.resolve({ id: applicationId }),
    searchParams: Promise.resolve(searchParams),
  });
const getListHref = async (searchParams: Record<string, string>) => {
  const html = renderToStaticMarkup(await openDetail(searchParams));
  return /href="([^"]*)"/.exec(html)?.[1]?.replaceAll('&amp;', '&');
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requirePageAccess).mockResolvedValue({ role: 'admin' } as never);
  vi.mocked(listApplications).mockResolvedValue({ data: [], page: {} } as never);
  vi.mocked(findApplication).mockResolvedValue({ id } as never);
});

describe('/applications', () => {
  it('주소의 조건으로 조회하고, 잘못된 조건이면 전체 목록을 조회한다', async () => {
    await openList({ status: 'REVIEWING', page: '2' });
    expect(listApplications).toHaveBeenLastCalledWith({ status: 'REVIEWING', page: 2, limit: 20 });
    await openList({ status: 'WRONG', page: '2' });
    expect(listApplications).toHaveBeenLastCalledWith({ page: 1, limit: 20 });
  });
});

describe('/applications/[id]', () => {
  it('"신청 목록"은 보던 조건으로, 바로 들어왔으면 전체 목록으로 간다', async () => {
    expect(await getListHref({ list: 'status=REVIEWING&page=2' })).toBe(
      '/applications?status=REVIEWING&page=2',
    );
    expect(await getListHref({})).toBe('/applications');
  });

  it('틀린 id와 없는 신청은 404, DB 장애는 에러 화면으로 넘긴다', async () => {
    await expect(openDetail({}, 'wrong')).rejects.toThrow('404');
    vi.mocked(findApplication).mockRejectedValueOnce(apiErrors.notFound());
    await expect(openDetail()).rejects.toThrow('404');
    vi.mocked(findApplication).mockRejectedValueOnce(new Error('DB 장애'));
    await expect(openDetail()).rejects.toThrow('DB 장애');
  });
});

it('APPLICATIONS 권한이 없으면 조회하지 않는다', async () => {
  vi.mocked(requirePageAccess).mockRejectedValue(new Error('이동 /'));
  await expect(openList({})).rejects.toThrow('이동 /');
  await expect(openDetail()).rejects.toThrow('이동 /');
  expect(requirePageAccess).toHaveBeenCalledWith('APPLICATIONS');
  expect(listApplications).not.toHaveBeenCalled();
  expect(findApplication).not.toHaveBeenCalled();
});
