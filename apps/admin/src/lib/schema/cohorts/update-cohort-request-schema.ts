import { z } from 'zod';

import { checkCohortPeriod, cohortFields } from './cohort-request-schema';

/**
 * 04번 `UpdateCohortRequest` = Omit<CohortRequest, 'courseId'> (전체 교체).
 * courseId는 무시하지 않고 400이어야 하므로 strict로 모르는 필드를 거부한다.
 */
export const updateCohortRequestSchema = z
  .strictObject(cohortFields)
  .superRefine(checkCohortPeriod);

export type UpdateCohortRequest = z.infer<typeof updateCohortRequestSchema>;
