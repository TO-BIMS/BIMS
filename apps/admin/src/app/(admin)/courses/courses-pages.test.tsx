import { requirePageAccess } from '@/lib/auth';
import { listAdminCourses } from '@/lib/server/courses';

import CourseEditPage from './[id]/edit/page';
import CourseNewPage from './new/page';
import CoursesPage from './page';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('404');
  },
  useRouter: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@/lib/server/courses', () => ({ listAdminCourses: vi.fn(async () => [{ id: 'a' }]) }));

const openEdit = (id: string) =>
  CourseEditPage({ params: Promise.resolve({ id }), searchParams: Promise.resolve({}) });

beforeEach(() => vi.clearAllMocks());

describe('과정 페이지 /courses, /courses/new, /courses/[id]/edit (ADM-04)', () => {
  it('세 페이지 모두 COURSES 권한을 확인한다', async () => {
    await CoursesPage();
    await CourseNewPage();
    await openEdit('a');
    expect(vi.mocked(requirePageAccess).mock.calls).toEqual([
      ['COURSES'],
      ['COURSES'],
      ['COURSES'],
    ]);
  });

  it('권한이 없으면 과정을 조회하지 않는다', async () => {
    // requirePageAccess의 redirect('/')는 예외를 던져 화면을 멈춘다
    vi.mocked(requirePageAccess).mockRejectedValueOnce(new Error('이동 /'));
    await expect(CoursesPage()).rejects.toThrow('이동 /');
    vi.mocked(requirePageAccess).mockRejectedValueOnce(new Error('이동 /'));
    await expect(openEdit('a')).rejects.toThrow('이동 /');
    expect(listAdminCourses).not.toHaveBeenCalled();
  });

  it('없는 과정의 수정 주소는 404다', async () => {
    await expect(openEdit('없음')).rejects.toThrow('404');
  });
});
