import { STUDENT_STATUSES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 07번 `AdminStudentListItem` (GET /api/students → Page, 이름순) */
export const adminStudentListItemSchema = z.object({
  id: idSchema,
  cohortId: idSchema,
  cohortName: z.string(),
  /** 기수 뱃지. 예: 'FE 16' (10번 "기수 뱃지") */
  cohortBadge: z.string(),
  name: z.string(),
  email: z.string(),
  status: z.enum(STUDENT_STATUSES),
  /** 등록(수강 확정)일 */
  createdAt: isoDateTimeSchema,
});

export type AdminStudentListItem = z.infer<typeof adminStudentListItemSchema>;
