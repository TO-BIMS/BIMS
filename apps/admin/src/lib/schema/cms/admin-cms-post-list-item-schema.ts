import { CMS_POST_STATUSES, CMS_POST_TYPES } from '@repo/db/constants';
import {
  adminRefSchema,
  idSchema,
  isoDateTimeSchema,
  pageResponse,
  publicUrlSchema,
} from '@repo/db/schemas';
import { z } from 'zod';

/** 09번 `AdminCmsPostListItem` (GET /api/cms-posts → Page, 수정일 내림차순) */
export const adminCmsPostListItemSchema = z.object({
  id: idSchema,
  type: z.enum(CMS_POST_TYPES),
  title: z.string(),
  status: z.enum(CMS_POST_STATUSES),
  thumbnailUrl: publicUrlSchema.nullable(),
  publishedAt: isoDateTimeSchema.nullable(),
  updatedAt: isoDateTimeSchema,
  author: adminRefSchema,
  /** web CmsPostCard와 같은 규칙: INTERVIEW만 'FE 16' 형식, NEWS는 null */
  cohortBadge: z.string().nullable(),
});

export type AdminCmsPostListItem = z.infer<typeof adminCmsPostListItemSchema>;

export const adminCmsPostPageSchema = pageResponse(adminCmsPostListItemSchema);

export type AdminCmsPostPage = z.infer<typeof adminCmsPostPageSchema>;
