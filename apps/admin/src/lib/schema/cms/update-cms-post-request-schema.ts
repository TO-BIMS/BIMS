import { type z } from 'zod';

import { cmsPostRequestSchema } from './cms-post-request-schema';

/** 09번 `UpdateCmsPostRequest` = CmsPostRequest (전체 교체, 상태는 그대로) */
export const updateCmsPostRequestSchema = cmsPostRequestSchema;

export type UpdateCmsPostRequest = z.infer<typeof updateCmsPostRequestSchema>;
