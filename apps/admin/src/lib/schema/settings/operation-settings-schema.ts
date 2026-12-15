import { z } from 'zod';

/** 20번 `OperationSettings` (GET·PUT /api/settings, super_admin). PUT 요청도 같은 모양이다 */
export const operationSettingsSchema = z.object({
  /** 출석률(%)이 이 값 미만이면 위험 신호 */
  attendanceRateMin: z.int().min(1).max(100),
  /** 연속 결석이 이 일수 이상이면 위험 신호 */
  consecutiveAbsenceAlert: z.int().min(1).max(30),
  /** 누적 지각이 이 횟수 이상이면 위험 신호 */
  lateCountAlert: z.int().min(1).max(100),
});

export type OperationSettings = z.infer<typeof operationSettingsSchema>;
