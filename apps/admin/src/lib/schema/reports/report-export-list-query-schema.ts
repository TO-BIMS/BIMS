import { adminPageQuerySchema, idSchema } from '@repo/db/schemas';
import { type z } from 'zod';

import { reportTypeSchema } from './report-type-schema';

/** 14번 `ReportExportListQuery` */
export const reportExportListQuerySchema = adminPageQuerySchema.extend({
  cohortId: idSchema.optional(),
  type: reportTypeSchema.optional(),
});

export type ReportExportListQuery = z.input<typeof reportExportListQuerySchema>;
