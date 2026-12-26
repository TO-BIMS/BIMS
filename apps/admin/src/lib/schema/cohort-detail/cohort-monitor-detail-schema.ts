import { z } from 'zod';

import { todayCohortSchema } from '../dashboard/today-block-schema';
import { weekItemSchema } from '../dashboard/week-block-schema';
import { operationSettingsSchema } from '../settings/operation-settings-schema';
import { cohortMonitorSchema } from './cohort-monitor-schema';

/** 19번 `CohortMonitorDetail` (GET /api/cohorts/[id]/monitor) */
export const cohortMonitorDetailSchema = cohortMonitorSchema.extend({
  today: todayCohortSchema.nullable(),
  week: z.array(weekItemSchema).nullable(),
  monthlyAttendance: z
    .array(
      z.object({
        /** 'YYYY-MM' */
        month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
        rate: z.number().nullable(),
      }),
    )
    .nullable(),
  criteria: operationSettingsSchema,
});

export type CohortMonitorDetail = z.infer<typeof cohortMonitorDetailSchema>;
