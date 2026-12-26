import { apiErrors } from '@repo/api';
import type { ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { requirePageAccess } from '@/lib/auth';
import { findStudent, getStudentAttendance, listStudents } from '@/lib/server/students';

import StudentDetailPage from './[id]/page';
import StudentsPage from './page';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@/lib/server/students', () => ({
  findStudent: vi.fn(),
  getStudentAttendance: vi.fn(),
  listStudents: vi.fn(),
  toDetail: vi.fn(async (doc: unknown) => doc),
}));
vi.mock('@/lib/server/cohorts', () => ({ listAdminCohorts: vi.fn(async () => []) }));
vi.mock('@/components/pages/students', () => ({
  StudentDetail: () => null,
  StudentFilters: () => null,
  StudentsView: () => null,
}));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  HydrationBoundary: ({ children }: { children: ReactNode }) => children,
}));

const id = '64b0000000000000000000a1';
const openList = (searchParams: Record<string, string>) =>
  StudentsPage({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) });
const openDetail = (
  searchParams: Record<string, string> = {},
  studentId = id,
): Promise<ReactElement> =>
  StudentDetailPage({
    params: Promise.resolve({ id: studentId }),
    searchParams: Promise.resolve(searchParams),
  });
const getListHref = async (searchParams: Record<string, string>) => {
  const html = renderToStaticMarkup(await openDetail(searchParams));
  return /href="([^"]*)"/.exec(html)?.[1]?.replaceAll('&amp;', '&');
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requirePageAccess).mockResolvedValue({ role: 'admin' } as never);
  vi.mocked(listStudents).mockResolvedValue({ data: [], page: {} } as never);
  vi.mocked(findStudent).mockResolvedValue({ id } as never);
  vi.mocked(getStudentAttendance).mockResolvedValue({
    records: { data: [{}], page: { total: 1 } },
  } as never);
});

describe('/students', () => {
  it('주소의 조건으로 조회하고, 잘못된 조건이면 전체 목록을 조회한다', async () => {
    await openList({ status: 'ENROLLED', page: '2' });
    expect(listStudents).toHaveBeenLastCalledWith({ status: 'ENROLLED', page: 2, limit: 20 });
    await openList({ status: 'WRONG', page: '2' });
    expect(listStudents).toHaveBeenLastCalledWith({ page: 1, limit: 20 });
  });
});

describe('/students/[id]', () => {
  it('"수강생 목록"은 보던 조건으로, 바로 들어왔으면 전체 목록으로 간다', async () => {
    expect(await getListHref({ list: 'status=ENROLLED&page=2' })).toBe(
      '/students?status=ENROLLED&page=2',
    );
    expect(await getListHref({})).toBe('/students');
  });

  it('출결 쪽은 attendancePage로 고르고, 잘못된 값이면 1쪽을 조회한다', async () => {
    await openDetail({ attendancePage: '2', page: '5' });
    expect(getStudentAttendance).toHaveBeenLastCalledWith(id, { page: 2, limit: 20 });
    await openDetail({ attendancePage: 'abc' });
    expect(getStudentAttendance).toHaveBeenLastCalledWith(id, { page: 1, limit: 20 });
  });

  it('마지막 쪽을 넘긴 출결 쪽은 1쪽으로 보낸다', async () => {
    vi.mocked(getStudentAttendance).mockResolvedValue({
      records: { data: [], page: { total: 21 } },
    } as never);
    await expect(openDetail({ attendancePage: '99', list: 'page=2' })).rejects.toMatchObject({
      digest: expect.stringContaining(`/students/${id}?list=page%3D2&attendancePage=1`),
    });
  });

  it('틀린 id와 없는 수강생은 404, DB 장애는 에러 화면으로 넘긴다', async () => {
    await expect(openDetail({}, 'wrong')).rejects.toThrow('404');
    vi.mocked(findStudent).mockRejectedValueOnce(apiErrors.notFound());
    await expect(openDetail()).rejects.toThrow('404');
    vi.mocked(findStudent).mockRejectedValueOnce(new Error('DB 장애'));
    await expect(openDetail()).rejects.toThrow('DB 장애');
  });
});

it('STUDENTS_VIEW 권한이 없으면 조회하지 않는다', async () => {
  vi.mocked(requirePageAccess).mockRejectedValue(new Error('이동 /'));
  await expect(openList({})).rejects.toThrow('이동 /');
  await expect(openDetail()).rejects.toThrow('이동 /');
  expect(requirePageAccess).toHaveBeenCalledWith('STUDENTS_VIEW');
  expect(listStudents).not.toHaveBeenCalled();
  expect(findStudent).not.toHaveBeenCalled();
});
