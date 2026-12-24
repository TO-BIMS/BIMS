import { STUDENT_STATUSES } from '@repo/db/constants';
import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 19번 `CohortStudent` (GET /api/cohorts/[id]/students: 이름순). 이메일·전화번호 없음 */
export const cohortStudentSchema = z.object({
  id: idSchema,
  name: z.string(),
  status: z.enum(STUDENT_STATUSES),
  linked: z.boolean(),
  /** 누적. 하차한 수강생은 하차 전 수업까지. 셀 수업이 없으면 null */
  attendanceRate: z.number().nullable(),
  lateCount: z.int().min(0),
  isRisk: z.boolean(),
});

export type CohortStudent = z.infer<typeof cohortStudentSchema>;
