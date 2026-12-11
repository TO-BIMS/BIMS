import {
  attendanceSourceSchema,
  entryResultSchema,
  exitResultSchema,
  finalStatusSchema,
  idSchema,
  isoDateTimeSchema,
} from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `AttendanceRow`. 수강생 정보는 이름과 id만 (manager도 보는 화면) */
export const attendanceRowSchema = z.object({
  studentId: idSchema,
  studentName: z.string(),
  /** null = 기록 없음 */
  attendanceId: idSchema.nullable(),
  checkInAt: isoDateTimeSchema.nullable(),
  entryResult: entryResultSchema.nullable(),
  checkOutAt: isoDateTimeSchema.nullable(),
  exitResult: exitResultSchema.nullable(),
  /** null = 기록 없음이고 아직 판정 전(수업 전·진행 중) */
  finalStatus: finalStatusSchema.nullable(),
  source: attendanceSourceSchema.nullable(),
  /** 이 값이 직전 응답의 serverTime보다 크면 "새로 들어온 기록"으로 강조 */
  updatedAt: isoDateTimeSchema.nullable(),
});

export type AttendanceRow = z.infer<typeof attendanceRowSchema>;
