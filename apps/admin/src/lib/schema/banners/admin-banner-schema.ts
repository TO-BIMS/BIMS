import { BANNER_TEXT_COLORS } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema, publicUrlSchema, storageKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 09번 `AdminBanner` (GET /api/banners: order 순) */
export const adminBannerSchema = z.object({
  id: idSchema,
  imageKey: storageKeySchema,
  imageUrl: publicUrlSchema,
  /** 모바일 이미지가 없는 옛 문서만 null */
  mobileImageKey: storageKeySchema.nullable(),
  mobileImageUrl: publicUrlSchema.nullable(),
  textColor: z.enum(BANNER_TEXT_COLORS),
  alt: z.string(),
  subtitle: z.string(),
  title: z.string(),
  description: z.string(),
  linkUrl: z.string().nullable(),
  order: z.int(),
  isActive: z.boolean(),
  createdAt: isoDateTimeSchema,
});

export type AdminBanner = z.infer<typeof adminBannerSchema>;
