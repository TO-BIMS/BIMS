import { z } from 'zod';

import { createCourseRequestSchema } from './create-course-request-schema';

const { code, slug } = createCourseRequestSchema.shape;

export const courseFormSchema = createCourseRequestSchema
  .omit({ thumbnailKey: true, isVisible: true })
  .extend({
    name: z.string().trim().min(1, '과정 이름을 입력해 주세요.').max(50),
    // 규칙은 요청 스키마 그대로 쓰고 화면 문구만 붙인다
    code: z.string().refine((value) => code.safeParse(value).success, '영문 대문자 2~10자'),
    slug: z
      .string()
      .refine((value) => slug.safeParse(value).success, '영문 소문자·숫자·하이픈 2~50자'),
    thumbnailFile: z.instanceof(File).nullable(),
    // 토글은 글자 값만 다룬다. 저장할 때 isVisible로 바꾼다
    visibility: z.enum(['visible', 'hidden']),
  });

export type CourseFormValues = z.infer<typeof courseFormSchema>;
