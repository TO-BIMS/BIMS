import { z } from 'zod';

import { createCourseRequestSchema } from './create-course-request-schema';

/** 04번 `UpdateCourseRequest` = Partial<CreateCourseRequest> & { isVisible?, order? } */
export const updateCourseRequestSchema = createCourseRequestSchema.partial().extend({
  isVisible: z.boolean().optional(),
  order: z.int().optional(),
});

export type UpdateCourseRequest = z.infer<typeof updateCourseRequestSchema>;
