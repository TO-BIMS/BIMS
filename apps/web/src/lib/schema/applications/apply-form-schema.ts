import {
  idSchema,
  isoDateTimeSchema,
  recruitOptionSchema,
  recruitStateSchema,
} from '@repo/db/schemas';
import { z } from 'zod';

/** 05번 `ApplyForm` (GET /api/apply/[cohortId]) */
export const applyFormSchema = z.object({
  cohortId: idSchema,
  cohortName: z.string(),
  courseName: z.string(),
  /** OPEN이 아니면 폼 대신 안내("모집 기간이 아닙니다") */
  recruitState: recruitStateSchema,
  recruitEndAt: isoDateTimeSchema,
  options: z.object({ portfolio: recruitOptionSchema, essay: recruitOptionSchema }),
});

export type ApplyForm = z.infer<typeof applyFormSchema>;
