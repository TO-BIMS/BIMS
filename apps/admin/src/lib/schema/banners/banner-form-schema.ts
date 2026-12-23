import { z } from 'zod';

import { bannerRequestSchema } from './banner-request-schema';

export const bannerFormSchema = bannerRequestSchema
  .omit({ imageKey: true, mobileImageKey: true, isActive: true })
  .extend({
    imageFile: z.instanceof(File).nullable(),
    mobileImageFile: z.instanceof(File).nullable(),
    // 토글은 글자 값만 다룬다. 저장할 때 isActive로 바꾼다
    activeStatus: z.enum(['active', 'inactive']),
    // 입력칸을 비우면 빈 문자열이다. 저장할 때 null로 바꾼다
    linkUrl: bannerRequestSchema.shape.linkUrl.or(z.literal('')),
  });

export type BannerFormValues = z.infer<typeof bannerFormSchema>;
