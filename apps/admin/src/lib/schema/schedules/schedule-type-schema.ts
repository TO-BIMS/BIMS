import { SCHEDULE_TYPES } from '@repo/db/constants';
import { z } from 'zod';

/** 04번 `ScheduleType`. 타입은 `@repo/db/constants`의 `ScheduleType` */
export const scheduleTypeSchema = z.enum(SCHEDULE_TYPES);
