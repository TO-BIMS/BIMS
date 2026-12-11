import { z } from 'zod';

// 목록 응답 `{ data: T[], page }` (00번 "API 응답 형식", 페이지 번호 방식).
export const pageMetaSchema = z.object({
  page: z.int().min(1),
  limit: z.int().min(1),
  total: z.int().min(0),
  totalPages: z.int().min(0),
});

export type PageMeta = z.infer<typeof pageMetaSchema>;

export const pageResponse = <T extends z.ZodType>(itemSchema: T) =>
  z.object({ data: z.array(itemSchema), page: pageMetaSchema });
