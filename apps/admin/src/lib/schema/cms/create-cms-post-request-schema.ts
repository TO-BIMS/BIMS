import { z } from 'zod';

import { cmsPostFieldsSchema, refineCohortId } from './cms-post-request-schema';

/** 09번 `CreateCmsPostRequest` = CmsPostRequest & { action: 'DRAFT' | 'PUBLISH' } */
export const createCmsPostRequestSchema = cmsPostFieldsSchema
  .extend({ action: z.enum(['DRAFT', 'PUBLISH']) })
  .superRefine(refineCohortId);

export type CreateCmsPostRequest = z.infer<typeof createCmsPostRequestSchema>;
