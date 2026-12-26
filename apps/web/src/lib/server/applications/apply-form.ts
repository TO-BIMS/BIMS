import { cache } from 'react';

import 'server-only';

import { apiErrors } from '@repo/api';
import { Cohort, connectDB, Course, type CohortDoc } from '@repo/db';

import type { ApplyForm } from '@/lib/schema/applications';
import { toSummary } from '@/lib/server/courses';
import { publicUrl } from '@/lib/storage';

type ObjectId = CohortDoc['courseId'];
export type ApplyCohort = CohortDoc & {
  _id: ObjectId;
  options: NonNullable<CohortDoc['options']>;
  classTime: NonNullable<CohortDoc['classTime']>;
};

/** 신청할 수 있는 기수: 있고, 과정이 공개 상태. 아니면 404 (05번, GET·POST 같음) */
export const findApplyCohort = async (cohortId: string) => {
  await connectDB();
  const cohort = await Cohort.findById(cohortId).lean<ApplyCohort>();
  if (!cohort) throw apiErrors.notFound();
  const course = await Course.findOne({ _id: cohort.courseId, isVisible: true }).lean();
  if (!course) throw apiErrors.notFound();
  return { cohort, course };
};

// generateMetadata와 page가 함께 불러도 한 요청에서 DB를 한 번만 읽는다
export const getApplyForm = cache(async (cohortId: string): Promise<ApplyForm> => {
  const { cohort, course } = await findApplyCohort(cohortId);
  return {
    course: {
      slug: course.slug,
      code: course.code,
      name: course.name,
      thumbnailUrl: publicUrl(course.thumbnailKey),
    },
    cohort: toSummary(cohort, new Date()),
    options: { portfolio: cohort.options.portfolio, essay: cohort.options.essay },
  };
});
