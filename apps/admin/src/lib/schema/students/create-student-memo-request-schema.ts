import { z } from 'zod';

import { STUDENT_MEMO_MAX } from '@/lib/constants';

/** 07번 `CreateStudentMemoRequest` (POST /api/students/[id]/memos). trim 1~1000자 */
export const createStudentMemoRequestSchema = z.object({
  content: z.string().trim().min(1).max(STUDENT_MEMO_MAX),
});

export type CreateStudentMemoRequest = z.infer<typeof createStudentMemoRequestSchema>;
