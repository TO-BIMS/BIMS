import { BANNER_ALT_MAX_LENGTH } from '@repo/db/constants';
import { storageKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 09번 `BannerRequest` (POST /api/banners) */
export const bannerRequestSchema = z.object({
  /** 새 이미지 'temp/...', 기존 'cms/...' */
  imageKey: storageKeySchema,
  /** trim 1~100자 (BANNER_ALT_MAX_LENGTH) */
  alt: z.string().trim().min(1).max(BANNER_ALT_MAX_LENGTH),
  /** 'https://...' 또는 '/'로 시작하는 사이트 안 경로, 500자 이하 */
  linkUrl: z
    .string()
    .max(500)
    .regex(/^(https:\/\/\S+|\/\S*)$/, "링크는 'https://' 또는 '/'로 시작해야 합니다.")
    .nullable(),
  isActive: z.boolean(),
});

export type BannerRequest = z.infer<typeof bannerRequestSchema>;
