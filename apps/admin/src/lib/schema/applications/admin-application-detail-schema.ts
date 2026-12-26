import { ACCEPTANCE_CANCEL_TYPES } from '@repo/db/constants';
import { adminRefSchema, idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminApplicationListItemSchema } from './admin-application-list-item-schema';

/** 05번 `AdminApplicationDetail` */
export const adminApplicationDetailSchema = adminApplicationListItemSchema.extend({
  essay: z.string().nullable(),
  portfolio: z
    .object({
      fileName: z.string(),
      size: z.int().min(0),
      mime: z.string(),
      /** 처리 후 DELETED → "파일 삭제됨" */
      state: z.enum(['AVAILABLE', 'DELETED']),
      /** R2 삭제 실패 기록. 있으면 관리자 화면 경고 */
      deleteError: z.string().nullable(),
    })
    .nullable(),
  /** 검토를 시작한 관리자. 검토 없이 결정했으면 null */
  reviewedBy: adminRefSchema.nullable(),
  reviewedAt: isoDateTimeSchema.nullable(),
  decidedBy: adminRefSchema.nullable(),
  /** 학생이 수강을 확정한 시각 */
  confirmedAt: isoDateTimeSchema.nullable(),
  /** CONFIRMED일 때만 */
  studentId: idSchema.nullable(),
  /** 쓰이지 않고 만료된 초대들의 만료 시각. 처리 이력에 쓴다 */
  inviteExpiredAts: z.array(isoDateTimeSchema),
  cancel: z
    .object({
      type: z.enum(ACCEPTANCE_CANCEL_TYPES),
      memo: z.string().nullable(),
      canceledBy: adminRefSchema,
      canceledAt: isoDateTimeSchema,
    })
    .nullable(),
});

export type AdminApplicationDetail = z.infer<typeof adminApplicationDetailSchema>;
