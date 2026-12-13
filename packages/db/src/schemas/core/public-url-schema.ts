import { z } from 'zod';

/** 00번 `PublicUrl`: 공개 버킷 이미지의 전체 URL (R2_PUBLIC_URL + '/' + key). 응답 전용 */
export const publicUrlSchema = z.url();

export type PublicUrl = z.infer<typeof publicUrlSchema>;
