import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { RISK_REASONS } from '@/lib/constants';

/** 15번 `RiskStudent`. 판정 기준은 운영 설정 값 (14번 "위험 신호 기준") */
export const riskStudentSchema = z.object({
  studentId: idSchema,
  name: z.string(),
  /** 개강일~어제 기준, 14번 calcAttendanceRate. 수업일 0이면 null */
  attendanceRate: z.number().nullable(),
  /** 최근 연속 결석 일수 */
  consecutiveAbsences: z.int().min(0),
  /** 누적 지각 */
  lateCount: z.int().min(0),
  reasons: z.array(z.enum(RISK_REASONS)).min(1),
});

export type RiskStudent = z.infer<typeof riskStudentSchema>;
