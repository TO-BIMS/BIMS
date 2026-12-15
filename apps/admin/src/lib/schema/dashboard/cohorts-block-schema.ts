import { z } from 'zod';

import { cohortMonitorSchema } from '../cohort-detail/cohort-monitor-schema';
import { operationSettingsSchema } from '../settings/operation-settings-schema';

/** 15번 `CohortsBlock` (GET /api/dashboard/cohorts). manager에게는 진행 중 기수만 */
export const cohortsBlockSchema = z.object({
  cohorts: z.array(cohortMonitorSchema),
  /** "위험 기준" 안내 문구에 쓴다 */
  criteria: operationSettingsSchema,
});

export type CohortsBlock = z.infer<typeof cohortsBlockSchema>;
