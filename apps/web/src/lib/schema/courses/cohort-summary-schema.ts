import { isoDateSchema, isoDateTimeSchema, recruitStateSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 04번 `CohortSummary` */
export const cohortSummarySchema = z.object({
  number: z.int(),
  /** cohorts.name, 예: "FE 16기" */
  name: z.string(),
  recruitState: recruitStateSchema,
  recruitStartAt: isoDateTimeSchema,
  recruitEndAt: isoDateTimeSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema,
});

export type CohortSummary = z.infer<typeof cohortSummarySchema>;
