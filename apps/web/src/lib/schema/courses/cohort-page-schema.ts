import {
  classTimeSchema,
  idSchema,
  isoDateSchema,
  isoDateTimeSchema,
  publicUrlSchema,
  recruitStateSchema,
  templateKeySchema,
} from '@repo/db/schemas';
import { z } from 'zod';

import { cmsPostCardSchema } from '../cms/cms-post-card-schema';

/** 04번 `CohortPage` (템플릿 props) */
export const cohortPageSchema = z.object({
  course: z.object({
    slug: z.string(),
    code: z.string(),
    name: z.string(),
    templateKey: templateKeySchema,
  }),
  cohortId: idSchema,
  cohortName: z.string(),
  number: z.int(),
  recruitState: recruitStateSchema,
  recruitStartAt: isoDateTimeSchema,
  recruitEndAt: isoDateTimeSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  classTime: classTimeSchema,
  capacity: z.int(),
  /** order 순 */
  instructors: z.array(z.object({ name: z.string(), imageUrl: publicUrlSchema })),
  /** '/apply/<cohortId>' */
  applyHref: z.string(),
  /** 게시된 인터뷰 최신 3개 */
  interviews: z.array(cmsPostCardSchema),
});

export type CohortPage = z.infer<typeof cohortPageSchema>;
