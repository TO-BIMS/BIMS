import { cohortPageSchema } from './cohort-page-schema';
import { courseCardSchema } from './course-card-schema';
import { courseDetailSchema } from './course-detail-schema';

const ID = '6751a1b2c3d4e5f6a7b8c9d0';
const cohort = {
  id: ID,
  number: 16,
  name: 'FE 16기',
  recruitState: 'OPEN',
  recruitStartAt: '2026-11-25T00:00:00.000Z',
  recruitEndAt: '2027-03-09T00:00:00.000Z',
  startDate: '2027-03-19',
  endDate: '2027-07-19',
  classTime: { days: ['MON'], start: '09:00', end: '18:00' },
  capacity: 30,
};

describe('04번 web 응답', () => {
  it('CourseCard: featuredCohort는 null 가능', () => {
    const card = {
      id: ID,
      slug: 'fe',
      code: 'FE',
      name: '프론트엔드',
      summary: '요약',
      thumbnailUrl: 'https://cdn.example.com/cms/courses/a.webp',
    };
    expect(courseCardSchema.safeParse({ ...card, featuredCohort: cohort }).success).toBe(true);
    expect(courseCardSchema.safeParse({ ...card, featuredCohort: null }).success).toBe(true);
    expect(courseCardSchema.safeParse(card).success).toBe(false);
  });

  it('CourseDetail: redirectCohortNo는 null 가능, recruitState는 3개 값만', () => {
    const detail = { slug: 'fe', code: 'FE', name: 'FE', summary: '', cohorts: [cohort] };
    expect(courseDetailSchema.safeParse({ ...detail, redirectCohortNo: null }).success).toBe(true);
    expect(
      courseDetailSchema.safeParse({
        ...detail,
        cohorts: [{ ...cohort, recruitState: 'RECRUITING' }],
        redirectCohortNo: 16,
      }).success,
    ).toBe(false);
  });

  it('CohortPage: 정상 예시 통과', () => {
    const page = {
      course: { slug: 'fe', code: 'FE', name: 'FE', templateKey: 'fe' },
      cohortId: ID,
      cohortName: 'FE 16기',
      number: 16,
      recruitState: 'OPEN',
      recruitStartAt: cohort.recruitStartAt,
      recruitEndAt: cohort.recruitEndAt,
      startDate: cohort.startDate,
      endDate: cohort.endDate,
      classTime: { days: ['MON', 'TUE'], start: '09:00', end: '18:00' },
      capacity: 30,
      instructors: [{ name: '강사', imageUrl: 'https://cdn.example.com/cms/a.webp' }],
      applyHref: `/apply/${ID}`,
      interviews: [
        {
          id: ID,
          type: 'INTERVIEW',
          title: '후기',
          thumbnailUrl: null,
          excerpt: '본문',
          publishedAt: '2026-12-01T00:00:00.000Z',
          cohortBadge: 'FE 15',
          isNew: false,
        },
      ],
    };
    expect(cohortPageSchema.safeParse(page).success).toBe(true);
    expect(
      cohortPageSchema.safeParse({ ...page, course: { ...page.course, templateKey: 'x' } }).success,
    ).toBe(false);
  });
});
