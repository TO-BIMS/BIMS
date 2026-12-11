import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 09번 `BannerOrderRequest`: 모든 배너 id를 빠짐없이, 화면 순서대로 (누락은 route에서 400 ORDER_MISMATCH) */
export const bannerOrderRequestSchema = z.object({
  ids: z
    .array(idSchema)
    .refine((ids) => new Set(ids).size === ids.length, '중복된 배너가 있습니다.'),
});

export type BannerOrderRequest = z.infer<typeof bannerOrderRequestSchema>;
