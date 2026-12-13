import { z } from 'zod';

/** 00번 `AdminPageQuery`: 관리자 목록. limit 기본 20, 최대 100 */
export const adminPageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type AdminPageQuery = z.input<typeof adminPageQuerySchema>;
