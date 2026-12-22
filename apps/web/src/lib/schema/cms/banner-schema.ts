import { BANNER_TEXT_COLORS } from '@repo/db/constants';
import { idSchema, publicUrlSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 09번 `Banner` (GET /api/banners: 활성, order 순) */
export const bannerSchema = z.object({
  id: idSchema,
  imageUrl: publicUrlSchema,
  /** 모바일 이미지가 없으면 imageUrl과 같은 값 */
  mobileImageUrl: publicUrlSchema,
  alt: z.string(),
  subtitle: z.string(),
  title: z.string(),
  description: z.string(),
  /** null이면 눌러도 이동하지 않음 */
  linkUrl: z.string().nullable(),
  textColor: z.enum(BANNER_TEXT_COLORS),
});

export type Banner = z.infer<typeof bannerSchema>;
