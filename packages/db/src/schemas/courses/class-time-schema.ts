import { z } from 'zod';

import { WEEKDAYS } from '../../constants/enums';
import { hhmmSchema } from '../core/hhmm-schema';
import { weekdaySchema } from '../core/weekday-schema';

// SPEC: 04 web(CohortPage)·admin(기수) 모두 쓰므로 00번 "두 앱 이상" 규칙으로 packages에 둔다.
/** 04번 `ClassTime`: days 1~7개, 중복 없음, 요일 순 정렬. end > start */
export const classTimeSchema = z
  .object({
    days: z
      .array(weekdaySchema)
      .min(1)
      .max(7)
      .refine((days) => new Set(days).size === days.length, '요일이 중복되었습니다.')
      .refine(
        (days) =>
          days.every((day, i) => i === 0 || WEEKDAYS.indexOf(day) > WEEKDAYS.indexOf(days[i - 1]!)),
        '요일은 월~일 순서로 보내야 합니다.',
      ),
    start: hhmmSchema,
    end: hhmmSchema,
  })
  .refine((value) => value.end > value.start, {
    path: ['end'],
    message: '종료 시각은 시작 시각보다 늦어야 합니다.',
  });

export type ClassTime = z.infer<typeof classTimeSchema>;
