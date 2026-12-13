import { z } from 'zod';

/** 00번 `PageQuery`: 사용자 목록. page는 1부터, 기본 1. limit은 받지 않는다(10 고정) */
export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
});

export type PageQuery = z.input<typeof pageQuerySchema>;
