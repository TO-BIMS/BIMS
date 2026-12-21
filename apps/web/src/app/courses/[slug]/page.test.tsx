import { ApiError } from '@repo/api';

import { getCohortPage, getCourseDetail } from '@/lib/server/courses';

import CohortDetailPage from './[cohort-no]/page';
import CoursePage from './page';

// 대표 기수로 이동하는 규칙과 404 조건을 확인한다
vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/courses', () => ({ getCohortPage: vi.fn(), getCourseDetail: vi.fn() }));
vi.mock('@/components/pages/course-templates', () => ({ CohortDetail: () => null }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

const course = { slug: 'frontend', code: 'FE', name: '', summary: '', cohorts: [] };
const notFoundError = new ApiError(404, 'NOT_FOUND', '없음');

const openCourse = () =>
  CoursePage({ params: Promise.resolve({ slug: 'frontend' }), searchParams: Promise.resolve({}) });
const openCohort = (cohortNo: string) =>
  CohortDetailPage({
    params: Promise.resolve({ slug: 'frontend', 'cohort-no': cohortNo }),
    searchParams: Promise.resolve({}),
  });

beforeEach(() => {
  vi.mocked(getCohortPage).mockReset();
  vi.mocked(getCourseDetail).mockReset();
});

describe('/courses/[slug]', () => {
  it('대표 기수로 보낸다', async () => {
    vi.mocked(getCourseDetail).mockResolvedValue({ ...course, redirectCohortNo: 16 });
    await expect(openCourse()).rejects.toThrow('REDIRECT /courses/frontend/16');
  });

  it('기수가 없거나 없는·비공개 과정이면 404', async () => {
    vi.mocked(getCourseDetail).mockResolvedValue({ ...course, redirectCohortNo: null });
    await expect(openCourse()).rejects.toThrow('NOT_FOUND');

    vi.mocked(getCourseDetail).mockRejectedValue(notFoundError);
    await expect(openCourse()).rejects.toThrow('NOT_FOUND');
  });
});

describe('/courses/[slug]/[cohort-no]', () => {
  it('숫자가 아닌 기수 번호는 조회하지 않고 404', async () => {
    for (const cohortNo of ['abc', '0', '1.5']) {
      await expect(openCohort(cohortNo)).rejects.toThrow('NOT_FOUND');
    }
    expect(getCohortPage).not.toHaveBeenCalled();
  });

  it('없는 기수면 404, DB 오류는 404로 숨기지 않는다', async () => {
    vi.mocked(getCourseDetail).mockResolvedValue({ ...course, redirectCohortNo: 16 });
    vi.mocked(getCohortPage).mockRejectedValue(notFoundError);
    await expect(openCohort('999')).rejects.toThrow('NOT_FOUND');

    vi.mocked(getCohortPage).mockRejectedValue(new Error('DB 연결 실패'));
    await expect(openCohort('16')).rejects.toThrow('DB 연결 실패');
  });
});
