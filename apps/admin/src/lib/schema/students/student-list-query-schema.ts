import { STUDENT_STATUSES } from '@repo/db/constants';
import { adminPageQuerySchema, idSchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 07번 `StudentListQuery` */
export const studentListQuerySchema = adminPageQuerySchema.extend({
  cohortId: idSchema.optional(),
  status: z.enum(STUDENT_STATUSES).optional(),
  /** 이름·이메일 부분 일치 */
  q: optionalQueryText,
});

export type StudentListQuery = z.input<typeof studentListQuerySchema>;
