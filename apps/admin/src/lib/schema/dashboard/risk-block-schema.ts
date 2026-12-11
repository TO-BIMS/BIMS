import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 15번 `RiskBlock` (GET /api/dashboard/risks) */
export const riskBlockSchema = z.object({
  /** 진행 중 기수만, ALERT 먼저, 그다음 출석률 오름차순 */
  students: z.array(
    z.object({
      studentId: idSchema,
      name: z.string(),
      cohortId: idSchema,
      cohortName: z.string(),
      /** 개강일~어제 기준, 14번 calcAttendanceRate. 수업일 0이면 null */
      attendanceRate: z.number().nullable(),
      /** 최근 연속 결석 일수 */
      consecutiveAbsences: z.int().min(0),
      /** 누적 지각+조퇴 */
      lateEarlyCount: z.int().min(0),
      /** ALERT = 기준 미달, CAUTION = 지각·조퇴 3의 배수 직전 */
      level: z.enum(['ALERT', 'CAUTION']),
      reasons: z.array(z.enum(['LOW_RATE', 'CONSECUTIVE_ABSENCE', 'NEAR_LATE_THRESHOLD'])),
    }),
  ),
});

export type RiskBlock = z.infer<typeof riskBlockSchema>;
