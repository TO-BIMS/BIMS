import { type z } from 'zod';

import { bannerRequestSchema } from './banner-request-schema';

/** 09번 `UpdateBannerRequest` = Partial<BannerRequest> */
export const updateBannerRequestSchema = bannerRequestSchema.partial();

export type UpdateBannerRequest = z.infer<typeof updateBannerRequestSchema>;
