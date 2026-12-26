import { z } from 'zod';

import { cmsPostFieldsSchema, refineCohortId } from './cms-post-request-schema';

export const cmsPostFormSchema = cmsPostFieldsSchema
  .pick({
    type: true,
    title: true,
    contentHtml: true,
    cohortId: true,
  })
  .extend({ thumbnailFile: z.instanceof(File).nullable() })
  .superRefine(refineCohortId);

export type CmsPostFormValues = z.infer<typeof cmsPostFormSchema>;
