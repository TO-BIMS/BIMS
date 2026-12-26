import { ApiError } from '@repo/api';

import { requirePageAccess } from '@/lib/auth';
import { findCohort } from '@/lib/server/cohorts';

import CohortEditPage from './[id]/edit/page';
import CohortNewPage from './new/page';

const ID = '64b0000000000000000000a1';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('404');
  },
  redirect: (path: string) => {
    throw new Error(`이동 ${path}`);
  },
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@/lib/server/admin-users', () => ({ listAdminUserOptions: vi.fn(async () => []) }));
vi.mock('@/lib/server/courses', () => ({ listAdminCourses: vi.fn(async () => []) }));
vi.mock('@/lib/server/cohorts', () => ({
  findCohort: vi.fn(),
  toCohortDetail: vi.fn(async (cohort: unknown) => cohort),
}));

type Access = Awaited<ReturnType<typeof requirePageAccess>>;
const setRole = (role: Access['role']) =>
  vi.mocked(requirePageAccess).mockResolvedValue({ role } as Access);
const openEdit = (id: string) =>
  CohortEditPage({ params: Promise.resolve({ id }), searchParams: Promise.resolve({}) });
const setStatus = (status: string) =>
  vi.mocked(findCohort).mockResolvedValue({ status } as Awaited<ReturnType<typeof findCohort>>);

beforeEach(() => vi.clearAllMocks());

describe('기수 페이지 /cohorts/new, /cohorts/[id]/edit (ADM-05)', () => {
  it('등록과 수정은 COHORTS_EDIT 권한을 확인한다', async () => {
    setRole('admin');
    setStatus('RECRUITING');
    await CohortNewPage();
    await openEdit(ID);
    expect(vi.mocked(requirePageAccess).mock.calls).toEqual([['COHORTS_EDIT'], ['COHORTS_EDIT']]);
  });

  it('종료된 기수의 수정은 super_admin만 열 수 있고, 다른 역할은 목록으로 보낸다', async () => {
    setStatus('ENDED');
    setRole('admin');
    await expect(openEdit(ID)).rejects.toThrow('이동 /cohorts');
    setRole('super_admin');
    await expect(openEdit(ID)).resolves.toBeTruthy();
  });

  it('없는 기수와 잘못된 주소는 404다', async () => {
    setRole('admin');
    await expect(openEdit('없음')).rejects.toThrow('404');
    expect(findCohort).not.toHaveBeenCalled();
    vi.mocked(findCohort).mockRejectedValue(
      new ApiError(404, 'NOT_FOUND', '대상을 찾을 수 없습니다.'),
    );
    await expect(openEdit(ID)).rejects.toThrow('404');
  });
});
