import { idSchema, isoDateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { diffIsoDates, toKstDate } from '@/lib/utils/date';

import { scheduleTypeSchema } from './schedule-type-schema';

/** 04번 `CreateScheduleRequest` (POST /api/schedules) */
export const createScheduleRequestSchema = z
  .object({
    /** CLASS는 필수, LEAVE는 null */
    cohortId: idSchema.nullable(),
    /** LEAVE만, 필수 */
    adminUserId: idSchema.optional(),
    type: scheduleTypeSchema,
    /** trim 1~50자. LEAVE가 아니면 필수, LEAVE는 보내도 저장하지 않는다 */
    title: z.string().trim().max(50).optional(),
    startAt: isoDateTimeSchema,
    /** > startAt. CLASS·반복은 같은 KST 날짜, 그 밖은 최대 366일 */
    endAt: isoDateTimeSchema,
    // SPEC: 04 PM 결정(2026-12-16) 반복 요일은 월~금만. 주말 일정은 반복 없이 직접 등록한다
    /** weekdays는 MON~FRI 중 1~5개, until은 시작일 이후 1년 이내. 공휴일은 서버가 건너뛴다 */
    repeat: z
      .object({
        weekdays: z
          .array(z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI']))
          .min(1)
          .max(5),
        until: isoDateSchema,
      })
      .optional(),
  })
  .superRefine((value, ctx) => {
    const isLeave = value.type === 'LEAVE';
    if (!isLeave && !value.title) {
      ctx.addIssue({ code: 'custom', path: ['title'], message: '제목을 입력해 주세요.' });
    }
    if (value.type === 'CLASS' && !value.cohortId) {
      ctx.addIssue({ code: 'custom', path: ['cohortId'], message: '기수를 선택해 주세요.' });
    }
    if (isLeave && value.cohortId) {
      ctx.addIssue({
        code: 'custom',
        path: ['cohortId'],
        message: '연차·병가에는 기수를 선택할 수 없습니다.',
      });
    }
    if (isLeave !== Boolean(value.adminUserId)) {
      ctx.addIssue({
        code: 'custom',
        path: ['adminUserId'],
        message: isLeave ? '관리자를 선택해 주세요.' : '관리자는 연차·병가에만 선택할 수 있습니다.',
      });
    }
    if (Date.parse(value.endAt) <= Date.parse(value.startAt)) {
      ctx.addIssue({
        code: 'custom',
        path: ['endAt'],
        message: '종료 시각은 시작 시각보다 늦어야 합니다.',
      });
    }
    const days = diffIsoDates(toKstDate(value.startAt), toKstDate(value.endAt));
    if ((value.type === 'CLASS' || value.repeat) && days !== 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['endAt'],
        message: '시작과 종료는 같은 날이어야 합니다.',
      });
    } else if (days + 1 > 366) {
      ctx.addIssue({
        code: 'custom',
        path: ['endAt'],
        message: '일정은 최대 366일까지 등록할 수 있습니다.',
      });
    }
    if (value.repeat) {
      const startDate = toKstDate(value.startAt);
      const repeatDays = diffIsoDates(startDate, value.repeat.until);
      const oneYearLater = `${Number(startDate.slice(0, 4)) + 1}${startDate.slice(4)}`;
      if (repeatDays < 0 || value.repeat.until > oneYearLater) {
        ctx.addIssue({
          code: 'custom',
          path: ['repeat', 'until'],
          message: '반복 종료일은 시작일부터 1년 이내여야 합니다.',
        });
      }
    }
  });

export type CreateScheduleRequest = z.infer<typeof createScheduleRequestSchema>;
