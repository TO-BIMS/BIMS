import { idSchema, isoDateSchema, isoDateTimeSchema, recruitStateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { cohortStatusSchema } from '../cohorts/cohort-status-schema';
import { riskStudentSchema } from '../dashboard/risk-student-schema';

const count = z.int().min(0);

/** 19번 `CohortMonitor`. 대시보드 기수 카드(15번)와 기수 상세가 같이 쓴다. 해당 없는 항목은 null */
export const cohortMonitorSchema = z.object({
  cohort: z.object({
    id: idSchema,
    courseCode: z.string(),
    courseName: z.string(),
    number: z.int(),
    name: z.string(),
    status: cohortStatusSchema,
    recruitState: recruitStateSchema,
    recruitStartAt: isoDateTimeSchema,
    recruitEndAt: isoDateTimeSchema,
    startDate: isoDateSchema,
    endDate: isoDateSchema,
  }),
  dday: z
    .object({
      kind: z.enum(['RECRUIT_END', 'START', 'END']),
      date: isoDateSchema,
      /** date − 오늘(KST). 지났으면 음수 */
      days: z.int(),
    })
    .nullable(),
  risks: z.array(riskStudentSchema).nullable(),
  learning: z
    .object({
      progressRate: z.number().nullable(),
      attendanceRate: z.number().nullable(),
      projectProgress: z.number().nullable(),
      assignmentSubmitRate: z.number().nullable(),
      missingAssignments: count.nullable(),
    })
    .nullable(),
  completion: z
    .object({
      /** 출석률이 운영 설정 기준 이상인 수강생 수. 수업일 0이면 null */
      met: count.nullable(),
      total: count,
      completed: count,
    })
    .nullable(),
  /** 수강 확정 현황: 수강 확정 신청 / 합격 신청(확정 대기 포함). APPLICATIONS 권한이 없어도 보낸다 */
  enrollment: z.object({ confirmed: count, total: count }).nullable(),
  /** APPLICATIONS 권한이 없으면 null */
  recruitment: z
    .object({
      received: count,
      /** 접수(SUBMITTED)가 아닌 신청 */
      reviewed: count,
      /** 확정 대기 + 수강 확정. 합격 취소는 뺀다 */
      accepted: count,
      rejected: count,
      /** 정원. 접수율과 함께 보여 준다 */
      capacity: z.int().min(1),
      /** 접수 ÷ 정원 × 100, 정수 반올림. 100을 넘을 수 있다 */
      receivedRate: count,
      /** 미결정 신청 중 오래된 순 3건 */
      waiting: z
        .array(
          z.object({
            applicationId: idSchema,
            name: z.string(),
            createdAt: isoDateTimeSchema,
            waitingDays: count,
          }),
        )
        .max(3),
      waitingCount: count,
    })
    .nullable(),
});

export type CohortMonitor = z.infer<typeof cohortMonitorSchema>;
