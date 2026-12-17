import {
  DROP_TYPES,
  STUDENT_GENDERS,
  STUDENT_INFO_FIELDS,
  STUDENT_STATUSES,
} from '@repo/db/constants';
import { adminRefSchema, idSchema, inviteStateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminStudentListItemSchema } from './admin-student-list-item-schema';

/** 07번 `AdminStudentDetail` */
export const adminStudentDetailSchema = adminStudentListItemSchema.extend({
  /** '<과정 code> <기수 number>'. 예: 'FE 16' (2026-12-16) */
  cohortBadge: z.string(),
  /** 숫자만. 화면에서 010-1234-5678로 표시 */
  phone: z.string().nullable(),
  gender: z.enum(STUDENT_GENDERS).nullable(),
  linkedAt: isoDateTimeSchema.nullable(),
  /** 연동 회원 */
  member: z.object({ id: idSchema, nickname: z.string() }).nullable(),
  drop: z
    .object({
      type: z.enum(DROP_TYPES),
      reason: z.string(),
      droppedBy: adminRefSchema,
      droppedAt: isoDateTimeSchema,
      restoredBy: adminRefSchema.nullable(),
      restoredAt: isoDateTimeSchema.nullable(),
    })
    .nullable(),
  /** 최신순 */
  statusHistory: z.array(
    z.object({
      from: z.enum(STUDENT_STATUSES),
      to: z.enum(STUDENT_STATUSES),
      by: adminRefSchema,
      at: isoDateTimeSchema,
      reason: z.string().nullable(),
    }),
  ),
  /** 최신순 */
  infoHistory: z.array(
    z.object({
      field: z.enum(STUDENT_INFO_FIELDS),
      from: z.string().nullable(),
      to: z.string().nullable(),
      by: adminRefSchema,
      at: isoDateTimeSchema,
    }),
  ),
  /** 최신순. 코드 문자열은 내보내지 않는다 */
  inviteCodes: z.array(
    z.object({
      state: inviteStateSchema,
      expiresAt: isoDateTimeSchema,
      usedAt: isoDateTimeSchema.nullable(),
      revokedAt: isoDateTimeSchema.nullable(),
      createdAt: isoDateTimeSchema,
    }),
  ),
  /** 최신순 (2026-12-16) */
  memos: z.array(
    z.object({ id: idSchema, content: z.string(), by: adminRefSchema, at: isoDateTimeSchema }),
  ),
});

export type AdminStudentDetail = z.infer<typeof adminStudentDetailSchema>;
