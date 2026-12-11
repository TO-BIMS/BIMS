import { STUDENT_STATUSES } from '@repo/db/constants';
import { idSchema, inviteStateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 07번 `AdminStudentListItem` (GET /api/students → Page, 이름순) */
export const adminStudentListItemSchema = z.object({
  id: idSchema,
  cohortId: idSchema,
  cohortName: z.string(),
  name: z.string(),
  email: z.string(),
  status: z.enum(STUDENT_STATUSES),
  /** userId 있음 = 인증 */
  linked: z.boolean(),
  /** 최신 코드 기준. 코드가 없으면 null */
  inviteState: inviteStateSchema.nullable(),
  inviteExpiresAt: isoDateTimeSchema.nullable(),
  /** 등록(승인)일 */
  createdAt: isoDateTimeSchema,
});

export type AdminStudentListItem = z.infer<typeof adminStudentListItemSchema>;
