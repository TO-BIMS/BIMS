import { z } from 'zod';

import { ATTENDANCE_FINAL_STATUSES } from '../../constants/enums';

/** 08번 `FinalStatus`. 타입은 `@repo/db/constants`의 `AttendanceFinalStatus` */
export const finalStatusSchema = z.enum(ATTENDANCE_FINAL_STATUSES);
