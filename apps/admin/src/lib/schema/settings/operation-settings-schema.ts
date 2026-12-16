import { z } from 'zod';

const integerUpTo = (max: number) => {
  const message = `1~${max} 사이의 정수를 입력해 주세요.`;
  return z.int(message).min(1, message).max(max, message);
};

/** 20번 `OperationSettings` (GET·PUT /api/settings, super_admin). PUT 요청도 같은 모양이다 */
export const operationSettingsSchema = z.object({
  /** 출석률(%)이 이 값 미만이면 위험 신호 */
  attendanceRateMin: integerUpTo(100),
  /** 연속 결석이 이 일수 이상이면 위험 신호 */
  consecutiveAbsenceAlert: integerUpTo(30),
  /** 누적 지각이 이 횟수 이상이면 위험 신호 */
  lateCountAlert: integerUpTo(100),
});

export type OperationSettings = z.infer<typeof operationSettingsSchema>;
