import { idSchema, isoDateSchema, isoDateTimeSchema, recruitStateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { cohortStatusSchema } from './cohort-status-schema';

/** 04번 `AdminCohortListItem` (GET /api/cohorts: 개강일 내림차순) */
export const adminCohortListItemSchema = z.object({
  id: idSchema,
  courseId: idSchema,
  courseName: z.string(),
  /** 과정 code(예: FE). CMS 미리보기의 기수 뱃지 (2026-12-22 PM 결정) */
  courseCode: z.string(),
  number: z.int(),
  name: z.string(),
  status: cohortStatusSchema,
  recruitState: recruitStateSchema,
  recruitStartAt: isoDateTimeSchema,
  recruitEndAt: isoDateTimeSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  capacity: z.int(),
  /** DROPPED 제외 */
  studentCount: z.int().min(0),
  /** APPLICATIONS 권한이 없으면 null */
  applicationCount: z.int().min(0).nullable(),
  /** 합격 신청 수(ACCEPTED + CONFIRMED). APPLICATIONS 권한이 없어도 보낸다 */
  acceptedCount: z.int().min(0),
  createdAt: isoDateTimeSchema,
});

export type AdminCohortListItem = z.infer<typeof adminCohortListItemSchema>;
