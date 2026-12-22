import { recruitOptionSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { cohortSummarySchema, courseCardSchema } from '@/lib/schema/courses';

/** 05번 `ApplyForm` (GET /api/apply/[cohortId]). 화면의 기수 카드에 과정·기수 정보를 쓴다 */
export const applyFormSchema = z.object({
  course: courseCardSchema.pick({ slug: true, code: true, name: true, thumbnailUrl: true }),
  /** recruitState가 OPEN이 아니면 폼 대신 안내("모집 기간이 아닙니다") */
  cohort: cohortSummarySchema,
  options: z.object({ portfolio: recruitOptionSchema, essay: recruitOptionSchema }),
});

export type ApplyForm = z.infer<typeof applyFormSchema>;
