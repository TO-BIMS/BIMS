import {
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
  options: z.object({ portfolio: recruitOptionSchema, essay: recruitOptionSchema }),
  optionsLockedAt: isoDateTimeSchema.nullable(),
  /** '/courses/<slug>/<number>' */
  publicPath: z.string(),
});

export type AdminCohortDetail = z.infer<typeof adminCohortDetailSchema>;
