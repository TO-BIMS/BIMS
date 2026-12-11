import { COHORT_STATUSES } from '@repo/db/constants';
import { z } from 'zod';

/** 04번 `CohortStatus`. 타입은 `@repo/db/constants`의 `CohortStatus` */
export const cohortStatusSchema = z.enum(COHORT_STATUSES);
