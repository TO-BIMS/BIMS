import { z } from 'zod';

import { cmsPostRequestSchema } from './cms-post-request-schema';

/** 09번 `CreateCmsPostRequest` = CmsPostRequest & { action: 'DRAFT' | 'PUBLISH' } */
export const createCmsPostRequestSchema = cmsPostRequestSchema.extend({
  action: z.enum(['DRAFT', 'PUBLISH']),
});

export type CreateCmsPostRequest = z.infer<typeof createCmsPostRequestSchema>;
