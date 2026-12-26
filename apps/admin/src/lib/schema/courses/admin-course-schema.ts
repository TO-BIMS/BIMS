import { idSchema, isoDateTimeSchema, publicUrlSchema, templateKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 04번 `AdminCourse` (GET /api/courses: order 순) */
export const adminCourseSchema = z.object({
  id: idSchema,
  code: z.string(),
  name: z.string(),
  slug: z.string(),
  templateKey: templateKeySchema,
  summary: z.string(),
  thumbnailUrl: publicUrlSchema,
  order: z.int(),
  isVisible: z.boolean(),
  cohortCount: z.int().min(0),
  createdAt: isoDateTimeSchema,
});

export type AdminCourse = z.infer<typeof adminCourseSchema>;
