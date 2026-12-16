import { templateKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 04번 `CreateCourseRequest`. order는 맨 뒤 */
export const createCourseRequestSchema = z.object({
  /** 예: FE */
  code: z.string().regex(/^[A-Z]{2,10}$/),
  /** trim 1~50자 */
  name: z.string().trim().min(1).max(50),
  /** /^[a-z0-9-]+$/, 2~50자 */
  slug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-]+$/),
  templateKey: templateKeySchema,
  /** trim 0~200자 */
  summary: z.string().trim().max(200),
  /** 공개 / 비공개. 등록 화면에서 고른 값 (2026-12-16 PM 결정) */
  isVisible: z.boolean(),
});

export type CreateCourseRequest = z.infer<typeof createCourseRequestSchema>;
