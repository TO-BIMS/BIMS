import { adminRefSchema, idSchema, isoDateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { reportFormatSchema } from './report-format-schema';
import { reportTypeSchema } from './report-type-schema';

/** 14번 `ReportExport` (GET /api/reports/exports → Page, 최신순) */
export const reportExportSchema = z.object({
  id: idSchema,
  type: reportTypeSchema,
  cohortId: idSchema,
  cohortName: z.string(),
  format: reportFormatSchema,
  periodFrom: isoDateSchema,
  periodTo: isoDateSchema,
  exportedBy: adminRefSchema,
  exportedAt: isoDateTimeSchema,
});

export type ReportExport = z.infer<typeof reportExportSchema>;
