import {
  adminRefSchema,
  classTimeSchema,
  isoDateTimeSchema,
  publicUrlSchema,
  recruitOptionSchema,
  storageKeySchema,
} from '@repo/db/schemas';
import { z } from 'zod';

import { adminCohortListItemSchema } from './admin-cohort-list-item-schema';

/** 04번 `AdminCohortDetail` */
export const adminCohortDetailSchema = adminCohortListItemSchema.extend({
  classTime: classTimeSchema,
  /** order 순 */
  instructors: z.array(
    z.object({ name: z.string(), imageKey: storageKeySchema, imageUrl: publicUrlSchema }),
  ),
  /** 담당 클래스 매니저 */
  classManagers: z.array(adminRefSchema),
  /** 담당 관리자 */
  admins: z.array(adminRefSchema),
  options: z.object({ portfolio: recruitOptionSchema, essay: recruitOptionSchema }),
  optionsLockedAt: isoDateTimeSchema.nullable(),
  /** '/courses/<slug>/<number>' */
  publicPath: z.string(),
});

export type AdminCohortDetail = z.infer<typeof adminCohortDetailSchema>;
