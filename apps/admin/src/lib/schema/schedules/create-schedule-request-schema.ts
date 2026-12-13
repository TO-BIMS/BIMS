import { idSchema, isoDateSchema, isoDateTimeSchema, weekdaySchema } from '@repo/db/schemas';
import { z } from 'zod';

import { diffIsoDates, toKstDate } from '@/lib/utils/date';

import { scheduleTypeSchema } from './schedule-type-schema';

/** 04번 `CreateScheduleRequest` (POST /api/schedules) */
export const createScheduleRequestSchema = z
  .object({
    cohortId: idSchema.nullable(),
    type: scheduleTypeSchema,
    /** trim 1~50자 */
    title: z.string().trim().min(1).max(50),
    startAt: isoDateTimeSchema,
    /** > startAt, 같은 KST 날짜 */
    endAt: isoDateTimeSchema,
    /** weekdays 1~7개, until은 시작일 이후 1년 이내 */
    repeat: z
      .object({
        weekdays: z.array(weekdaySchema).min(1).max(7),
        until: isoDateSchema,
      })
      .optional(),
  })
  .superRefine((value, ctx) => {
    if (Date.parse(value.endAt) <= Date.parse(value.startAt)) {
      ctx.addIssue({
        code: 'custom',
        path: ['endAt'],
        message: '종료 시각은 시작 시각보다 늦어야 합니다.',
      });
    }
    if (toKstDate(value.endAt) !== toKstDate(value.startAt)) {
      ctx.addIssue({
        code: 'custom',
        path: ['endAt'],
        message: '시작과 종료는 같은 날이어야 합니다.',
      });
    }
    if (value.repeat) {
      const startDate = toKstDate(value.startAt);
      const days = diffIsoDates(startDate, value.repeat.until);
      const oneYearLater = `${Number(startDate.slice(0, 4)) + 1}${startDate.slice(4)}`;
      if (days < 0 || value.repeat.until > oneYearLater) {
        ctx.addIssue({
          code: 'custom',
          path: ['repeat', 'until'],
          message: '반복 종료일은 시작일부터 1년 이내여야 합니다.',
        });
      }
    }
  });

export type CreateScheduleRequest = z.infer<typeof createScheduleRequestSchema>;
