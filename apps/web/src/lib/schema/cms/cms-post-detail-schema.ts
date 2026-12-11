import { z } from 'zod';

import { cmsPostCardSchema } from './cms-post-card-schema';

/** 09번 `CmsPostDetail` */
export const cmsPostDetailSchema = cmsPostCardSchema.extend({
  /** 표시용 HTML (toDisplayHtml) */
  contentHtml: z.string(),
});

export type CmsPostDetail = z.infer<typeof cmsPostDetailSchema>;
