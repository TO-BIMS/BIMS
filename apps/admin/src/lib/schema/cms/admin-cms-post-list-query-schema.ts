import { CMS_POST_STATUSES, CMS_POST_TYPES } from '@repo/db/constants';
import { adminPageQuerySchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 09번 `AdminCmsPostListQuery` */
export const adminCmsPostListQuerySchema = adminPageQuerySchema.extend({
  type: z.enum(CMS_POST_TYPES).optional(),
  status: z.enum(CMS_POST_STATUSES).optional(),
  /** 제목 부분 일치 */
  q: optionalQueryText,
});

export type AdminCmsPostListQuery = z.input<typeof adminCmsPostListQuerySchema>;
