import { APPLICATION_STATUSES } from '@repo/db/constants';
import { adminPageQuerySchema, idSchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 05번 `ApplicationListQuery` */
export const applicationListQuerySchema = adminPageQuerySchema.extend({
  cohortId: idSchema.optional(),
  status: z.enum(APPLICATION_STATUSES).optional(),
  /** 이름·이메일 부분 일치 */
  q: optionalQueryText,
});

export type ApplicationListQuery = z.input<typeof applicationListQuerySchema>;
