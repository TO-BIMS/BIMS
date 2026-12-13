import { z } from 'zod';

import { ATTENDANCE_SOURCES } from '../../constants/enums';

/** 08번 `AttendanceSource`. 타입은 `@repo/db/constants`의 `AttendanceSource` */
export const attendanceSourceSchema = z.enum(ATTENDANCE_SOURCES);
