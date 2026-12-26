import { cache } from 'react';

import 'server-only';

import { apiErrors } from '@repo/api';
import { Cohort, connectDB, Course, type CohortDoc, type CourseDoc } from '@repo/db';
import { getRecruitState, utcToKstDate } from '@repo/utils';

import type { CohortPage, CohortSummary, CourseCard, CourseDetail } from '@/lib/schema/courses';
import { listCmsPosts } from '@/lib/server/cms';
import { publicUrl } from '@/lib/storage';

type ObjectId = CohortDoc['courseId'];
type CourseRecord = CourseDoc & { _id: ObjectId };
// 중첩 객체는 스키마 기본값으로 항상 있다
type CohortRecord = CohortDoc & {
  _id: ObjectId;
  classTime: NonNullable<CohortDoc['classTime']>;
};

export const toSummary = (cohort: CohortRecord, now: Date): CohortSummary => ({
  id: cohort._id.toString(),
  number: cohort.number,
  name: cohort.name,
  recruitState: getRecruitState(cohort, now),
  recruitStartAt: cohort.recruitStartAt.toISOString(),
  recruitEndAt: cohort.recruitEndAt.toISOString(),
  startDate: utcToKstDate(cohort.startDate),
  endDate: utcToKstDate(cohort.endDate),
  classTime: {
    days: cohort.classTime.days,
    start: cohort.classTime.start,
    end: cohort.classTime.end,
  },
  capacity: cohort.capacity,
});

/** 대표 기수: 모집 중 > 모집 예정(모집 시작이 가장 이른) > 가장 최근 시작. summaries는 개강일 내림차순 */
const pickFeatured = (summaries: CohortSummary[]) => {
  const open = summaries.find((cohort) => cohort.recruitState === 'OPEN');
  if (open) return open;
  const upcoming = summaries
    .filter((cohort) => cohort.recruitState === 'UPCOMING')
    .sort((a, b) => a.recruitStartAt.localeCompare(b.recruitStartAt));
  return upcoming[0] ?? summaries[0] ?? null;
};

const findCohortsOf = (courseIds: ObjectId[]) =>
  Cohort.find({ courseId: { $in: courseIds } })
    .sort({ startDate: -1, _id: -1 })
    .lean<CohortRecord[]>();

/** 공개 과정만 order 순 */
export const listCourseCards = async (): Promise<CourseCard[]> => {
  await connectDB();
  const courses = await Course.find({ isVisible: true })
    .sort({ order: 1, _id: 1 })
    .lean<CourseRecord[]>();
  const cohorts = await findCohortsOf(courses.map((course) => course._id));
  const now = new Date();
  return courses.map((course) => {
    const own = cohorts.filter((cohort) => String(cohort.courseId) === String(course._id));
    return {
      id: String(course._id),
      slug: course.slug,
      code: course.code,
      name: course.name,
      summary: course.summary,
      thumbnailUrl: publicUrl(course.thumbnailKey),
      featuredCohort: pickFeatured(own.map((cohort) => toSummary(cohort, now))),
    };
  });
};

/** 비공개 과정도 없는 과정처럼 404 */
const findVisibleCourse = async (slug: string) => {
  await connectDB();
  const course = await Course.findOne({ slug, isVisible: true }).lean<CourseRecord>();
  if (!course) throw apiErrors.notFound();
  return course;
};

export const getCourseDetail = async (slug: string): Promise<CourseDetail> => {
  const course = await findVisibleCourse(slug);
  const now = new Date();
  const cohorts = (await findCohortsOf([course._id])).map((cohort) => toSummary(cohort, now));
  return {
    slug: course.slug,
    code: course.code,
    name: course.name,
    summary: course.summary,
    cohorts,
    redirectCohortNo: pickFeatured(cohorts)?.number ?? null,
  };
};

// generateMetadata와 page가 함께 불러도 한 요청에서 DB를 한 번만 읽는다
export const getCohortPage = cache(async (slug: string, cohortNo: number): Promise<CohortPage> => {
  const course = await findVisibleCourse(slug);
  const cohort = await Cohort.findOne({
    courseId: course._id,
    number: cohortNo,
  }).lean<CohortRecord>();
  if (!cohort) throw apiErrors.notFound();
  const interviews = await listCmsPosts({ type: 'INTERVIEW', page: 1, limit: 3 });
  const instructors = [...cohort.instructors].sort((a, b) => a.order - b.order);
  return {
    course: {
      slug: course.slug,
      code: course.code,
      name: course.name,
      templateKey: course.templateKey,
    },
    cohortId: String(cohort._id),
    cohortName: cohort.name,
    ...toSummary(cohort, new Date()),
    instructors: instructors.map(({ name, imageKey }) => ({ name, imageUrl: publicUrl(imageKey) })),
    applyHref: `/apply/${String(cohort._id)}`,
    interviews: interviews.data,
  };
});
