import { z } from 'zod';

import { WEEKDAYS } from '../../constants/enums';

/** 00번 `Weekday`. 타입은 `@repo/db/constants`의 `Weekday` */
export const weekdaySchema = z.enum(WEEKDAYS);
