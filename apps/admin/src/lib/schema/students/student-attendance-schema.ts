import {
  adminPageQuerySchema,
  adminRefSchema,
  attendanceSourceSchema,
  entryResultSchema,
  exitResultSchema,
  finalStatusSchema,
  idSchema,
  isoDateTimeSchema,
  pageResponse,
} from '@repo/db/schemas';
import { z } from 'zod';

/** 07번 `StudentAttendanceQuery` */
export const studentAttendanceQuerySchema = adminPageQuerySchema;

/** 07번 `StudentAttendanceRecord` */
export const studentAttendanceRecordSchema = z.object({
  scheduleId: idSchema,
  title: z.string(),
  startAt: isoDateTimeSchema,
  endAt: isoDateTimeSchema,
  checkInAt: isoDateTimeSchema.nullable(),
  entryResult: entryResultSchema.nullable(),
  checkOutAt: isoDateTimeSchema.nullable(),
  exitResult: exitResultSchema.nullable(),
  /** 08번 computeFinalStatus. null = 아직 수업 중이고 기록 없음 */
  finalStatus: finalStatusSchema.nullable(),
  /** 기록이 없으면 null */
  source: attendanceSourceSchema.nullable(),
  /** 최신순. attendances.history 중 reason이 있는 것 */
  comments: z.array(
    z.object({
      from: finalStatusSchema.nullable(),
      to: finalStatusSchema,
      reason: z.string(),
      by: adminRefSchema,
      at: isoDateTimeSchema,
    }),
  ),
});

/** 07번 `StudentAttendance` (GET /api/students/[id]/attendance) */
export const studentAttendanceSchema = z.object({
  /** 개강 전 취소(PRE_START)면 null. 하차한 수강생은 하차 전 수업까지 */
  summary: z
    .object({
      /** 14번 계산식. 수업일수가 0이면 null */
      attendanceRate: z.number().nullable(),
      classDays: z.int().min(0),
      present: z.int().min(0),
      late: z.int().min(0),
      earlyLeave: z.int().min(0),
      /** 미확인은 세지 않는다 */
      absent: z.int().min(0),
      excused: z.int().min(0),
      unconfirmed: z.int().min(0),
    })
    .nullable(),
  /** 수업 시작 시각 내림차순 */
  records: pageResponse(studentAttendanceRecordSchema),
});

export type StudentAttendance = z.infer<typeof studentAttendanceSchema>;
export type StudentAttendanceRecord = z.infer<typeof studentAttendanceRecordSchema>;
