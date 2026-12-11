import { z } from 'zod';

import { cohortSummarySchema } from './cohort-summary-schema';

/** 04번 `CourseDetail` */
export const courseDetailSchema = z.object({
  slug: z.string(),
  code: z.string(),
  name: z.string(),
  summary: z.string(),
  /** 개강일 내림차순 */
  cohorts: z.array(cohortSummarySchema),
  /** /courses/[slug]가 보낼 기수 = featuredCohort의 number */
  redirectCohortNo: z.int().nullable(),
});

export type CourseDetail = z.infer<typeof courseDetailSchema>;
