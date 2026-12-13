import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 04번 GET /api/cohorts 요청 `{ courseId?: Id }` */
export const cohortListQuerySchema = z.object({ courseId: idSchema.optional() });

export type CohortListQuery = z.infer<typeof cohortListQuerySchema>;
