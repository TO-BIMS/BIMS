import { storageKeySchema, templateKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

const THUMBNAIL_REQUIRED_MESSAGE = '썸네일 이미지를 올려 주세요.';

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
  /** 필수. 새 이미지는 COURSE_THUMBNAIL로 올린 temp/ 키 (2026-12-20 PM 결정) */
  thumbnailKey: z
    .string({ error: THUMBNAIL_REQUIRED_MESSAGE })
    .min(1, THUMBNAIL_REQUIRED_MESSAGE)
    .pipe(storageKeySchema),
  /** 공개 / 비공개. 등록 화면에서 고른 값 (2026-12-16 PM 결정) */
  isVisible: z.boolean(),
});

export type CreateCourseRequest = z.infer<typeof createCourseRequestSchema>;
