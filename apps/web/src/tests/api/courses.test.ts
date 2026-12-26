// @vitest-environment node
import { Cohort, Course } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getCohortPage } from '@/app/api/courses/[slug]/cohorts/[cohort-no]/route';
import { GET as getCourse } from '@/app/api/courses/[slug]/route';
import { GET as listCourses } from '@/app/api/courses/route';
import { listCmsPosts } from '@/lib/server/cms';

const COURSE_ID = 'cccccccccccccccccccccccc';
const DAY_MS = 24 * 60 * 60 * 1000;

vi.mock('server-only', () => ({}));
vi.mock('@/lib/storage', () => ({ publicUrl: (key: string) => `https://cdn/${key}` }));
vi.mock('@/lib/server/cms', () => ({ listCmsPosts: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  Course: { find: vi.fn(), findOne: vi.fn() },
  Cohort: { find: vi.fn(), findOne: vi.fn() },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const sorted = (value: unknown) => ({ sort: () => lean(value) });
const course = {
  _id: COURSE_ID,
  slug: 'fe',
  code: 'FE',
  name: '프론트엔드',
  summary: '',
  templateKey: 'fe',
  thumbnailKey: 'cms/courses/fe.webp',
};

/** 지금 기준 모집 기간(일 단위 상대값) */
const cohort = (number: number, recruitFrom: number, recruitTo: number) => ({
  _id: `${number}`.padStart(24, 'a'),
  courseId: COURSE_ID,
  number,
  name: `FE ${number}기`,
  recruitStartAt: new Date(Date.now() + recruitFrom * DAY_MS),
  recruitEndAt: new Date(Date.now() + recruitTo * DAY_MS),
  startDate: new Date('2026-11-30T15:00:00Z'),
  endDate: new Date('2027-05-30T15:00:00Z'),
  capacity: 30,
  classTime: { days: ['MON'], start: '09:00', end: '18:00' },
  instructors: [
    { name: '둘', imageKey: 'cms/instructors/b.webp', order: 1 },
    { name: '하나', imageKey: 'cms/instructors/a.webp', order: 0 },
  ],
});
const noParams = { params: Promise.resolve({}) };
const get = (url: string) => new Request(`http://localhost${url}`);
const read = async (response: Response) =>
  (await response.json()) as { data?: Record<string, unknown>; error?: { code: string } };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listCmsPosts).mockResolvedValue({ data: [], page: {} } as never);
});

describe('GET /api/courses', () => {
  it('공개 과정만 찾고, 대표 기수는 모집 중 > 가장 이른 모집 예정 > 가장 최근 시작', async () => {
    vi.mocked(Course.find).mockReturnValue(sorted([course]) as never);
    vi.mocked(Cohort.find).mockReturnValue(
      sorted([cohort(18, 20, 30), cohort(17, 5, 10), cohort(16, -10, 5)]) as never,
    );
    const open = (await (await listCourses(get('/api/courses'), noParams)).json()) as {
      data: { featuredCohort: { number: number; recruitState: string } }[];
    };
    expect(Course.find).toHaveBeenCalledWith({ isVisible: true });
    expect(open.data[0]?.featuredCohort).toMatchObject({
      id: '16'.padStart(24, 'a'),
      number: 16,
      recruitState: 'OPEN',
    });

    vi.mocked(Cohort.find).mockReturnValue(
      sorted([cohort(18, 20, 30), cohort(17, 5, 10), cohort(16, -30, -20)]) as never,
    );
    const upcoming = (await (await listCourses(get('/api/courses'), noParams)).json()) as {
      data: { featuredCohort: { number: number } }[];
    };
    expect(upcoming.data[0]?.featuredCohort.number).toBe(17);
  });

  it('카드 정보: 썸네일 주소, 대표 기수 수업 시간·정원. 모집 중 16기 + 모집 예정 17기 → 16기', async () => {
    vi.mocked(Course.find).mockReturnValue(sorted([course]) as never);
    vi.mocked(Cohort.find).mockReturnValue(sorted([cohort(17, 5, 10), cohort(16, -1, 1)]) as never);
    const body = (await (await listCourses(get('/api/courses'), noParams)).json()) as {
      data: Record<string, unknown>[];
    };
    expect(body.data[0]).toMatchObject({
      thumbnailUrl: 'https://cdn/cms/courses/fe.webp',
      featuredCohort: {
        number: 16,
        recruitState: 'OPEN',
        classTime: { days: ['MON'], start: '09:00', end: '18:00' },
        capacity: 30,
      },
    });
  });

  it('모집이 모두 끝났으면 가장 최근 시작 기수를 CLOSED로', async () => {
    vi.mocked(Course.find).mockReturnValue(sorted([course]) as never);
    vi.mocked(Cohort.find).mockReturnValue(
      sorted([cohort(17, -60, -50), cohort(16, -200, -190)]) as never,
    );
    const body = (await (await listCourses(get('/api/courses'), noParams)).json()) as {
      data: { featuredCohort: { number: number; recruitState: string } }[];
    };
    expect(body.data[0]?.featuredCohort).toMatchObject({ number: 17, recruitState: 'CLOSED' });
  });
});

describe('GET /api/courses/[slug]', () => {
  it('없거나 비공개인 과정은 404', async () => {
    vi.mocked(Course.findOne).mockReturnValue(lean(null) as never);
    const response = await getCourse(get('/api/courses/fe'), {
      params: Promise.resolve({ slug: 'fe' }),
    });
    expect(response.status).toBe(404);
    expect(Course.findOne).toHaveBeenCalledWith({ slug: 'fe', isVisible: true });
  });

  it('기수가 모두 끝났으면 가장 최근 시작 기수로 보낸다', async () => {
    vi.mocked(Course.findOne).mockReturnValue(lean(course) as never);
    vi.mocked(Cohort.find).mockReturnValue(
      sorted([cohort(17, -60, -50), cohort(16, -200, -190)]) as never,
    );
    const body = await read(
      await getCourse(get('/api/courses/fe'), { params: Promise.resolve({ slug: 'fe' }) }),
    );
    expect(body.data?.redirectCohortNo).toBe(17);
  });
});

describe('GET /api/courses/[slug]/cohorts/[cohortNo]', () => {
  const open = (cohortNo: string) =>
    getCohortPage(get(`/api/courses/fe/cohorts/${cohortNo}`), {
      params: Promise.resolve({ slug: 'fe', 'cohort-no': cohortNo }),
    });

  it('숫자가 아닌 기수 번호는 DB를 찾지 않고 404', async () => {
    expect((await open('abc')).status).toBe(404);
    expect((await open('0')).status).toBe(404);
    expect(Course.findOne).not.toHaveBeenCalled();
  });

  it('템플릿 데이터: 강사는 order 순, 신청 주소, 인터뷰 최신 3개', async () => {
    vi.mocked(Course.findOne).mockReturnValue(lean(course) as never);
    vi.mocked(Cohort.findOne).mockReturnValue(lean(cohort(16, -1, 1)) as never);

    const body = await read(await open('16'));

    expect(Cohort.findOne).toHaveBeenCalledWith({ courseId: COURSE_ID, number: 16 });
    expect(body.data).toMatchObject({
      course: { slug: 'fe', templateKey: 'fe' },
      cohortName: 'FE 16기',
      recruitState: 'OPEN',
      startDate: '2026-12-01',
      instructors: [
        { name: '하나', imageUrl: 'https://cdn/cms/instructors/a.webp' },
        { name: '둘', imageUrl: 'https://cdn/cms/instructors/b.webp' },
      ],
      applyHref: `/apply/${'16'.padStart(24, 'a')}`,
    });
    expect(listCmsPosts).toHaveBeenCalledWith({ type: 'INTERVIEW', page: 1, limit: 3 });
  });

  it('그 과정에 없는 기수 번호는 404', async () => {
    vi.mocked(Course.findOne).mockReturnValue(lean(course) as never);
    vi.mocked(Cohort.findOne).mockReturnValue(lean(null) as never);
    expect((await open('99')).status).toBe(404);
  });
});
