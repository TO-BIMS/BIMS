import { CMS_POST_TYPES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema, publicUrlSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 09번 `CmsPostCard` (04번 CohortPage.interviews도 쓴다) */
export const cmsPostCardSchema = z.object({
  id: idSchema,
  type: z.enum(CMS_POST_TYPES),
  title: z.string(),
  /** 없으면 화면 기본 이미지 */
  thumbnailUrl: publicUrlSchema.nullable(),
  /** 본문 텍스트 앞 100자(태그 제거, 넘으면 끝에 …) */
  excerpt: z.string(),
  publishedAt: isoDateTimeSchema,
});

export type CmsPostCard = z.infer<typeof cmsPostCardSchema>;
