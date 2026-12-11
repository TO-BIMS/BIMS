import { entryResultSchema, exitResultSchema, idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `QrMe` (GET /api/qr/me) */
export const qrMeSchema = z.object({
  state: z.enum(['ACTIVE', 'NOT_STUDENT']),
  /** 화면의 "서버 기준" 표시용 */
  serverTime: isoDateTimeSchema,
  /** NOT_STUDENT면 [] */
  cohorts: z.array(
    z.object({
      cohortId: idSchema,
      cohortName: z.string(),
      /** `${QR_BASE_URL}/?t=<token>` */
      qrPayload: z.string(),
      today: z
        .object({
          scheduleId: idSchema,
          title: z.string(),
          startAt: isoDateTimeSchema,
          endAt: isoDateTimeSchema,
        })
        .nullable(),
      /** 오늘 기록이 없으면 null */
      myAttendance: z
        .object({
          checkInAt: isoDateTimeSchema.nullable(),
          entryResult: entryResultSchema.nullable(),
          checkOutAt: isoDateTimeSchema.nullable(),
          exitResult: exitResultSchema.nullable(),
        })
        .nullable(),
    }),
  ),
});

export type QrMe = z.infer<typeof qrMeSchema>;
