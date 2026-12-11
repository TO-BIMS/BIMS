import { STUDENT_STATUSES } from '@repo/db/constants';
import { adminPageQuerySchema, idSchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 쿼리 문자열 불리언: 'true'·'false'만 받는다(z.coerce.boolean은 'false'도 true가 된다) */
const queryBoolean = z.enum(['true', 'false']).transform((value) => value === 'true');

/** 07번 `StudentListQuery` */
export const studentListQuerySchema = adminPageQuerySchema.extend({
  cohortId: idSchema.optional(),
  status: z.enum(STUDENT_STATUSES).optional(),
  linked: z.union([z.boolean(), queryBoolean]).optional(),
  /** 이름·이메일 부분 일치 */
  q: optionalQueryText,
});

export type StudentListQuery = z.input<typeof studentListQuerySchema>;
