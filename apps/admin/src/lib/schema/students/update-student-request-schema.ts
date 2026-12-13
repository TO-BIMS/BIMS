import { STUDENT_GENDERS } from '@repo/db/constants';
import { emailInput, personNameInput, phoneInput } from '@repo/db/schemas';
import { z } from 'zod';

/** 07번 `UpdateStudentRequest` (PATCH /api/students/[id]). 하나 이상 */
export const updateStudentRequestSchema = z
  .object({
    name: personNameInput.optional(),
    email: emailInput.optional(),
    /** null이면 지움 */
    phone: phoneInput.nullable().optional(),
    gender: z.enum(STUDENT_GENDERS).optional(),
  })
  .refine((value) => Object.values(value).some((field) => field !== undefined), {
    message: '바꿀 값을 하나 이상 보내야 합니다.',
  });

export type UpdateStudentRequest = z.infer<typeof updateStudentRequestSchema>;
