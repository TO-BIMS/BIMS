import { adminRefSchema, idSchema } from '@repo/db/schemas';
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
  decidedBy: adminRefSchema.nullable(),
  studentId: idSchema.nullable(),
});

export type AdminApplicationDetail = z.infer<typeof adminApplicationDetailSchema>;
