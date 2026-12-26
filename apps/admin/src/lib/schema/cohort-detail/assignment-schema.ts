import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 19번 `AssignmentRequest` (POST /api/cohorts/[id]/assignments, PATCH /api/assignments/[id]) */
export const assignmentRequestSchema = z.object({
  title: z.string().trim().min(1).max(50),
  description: z.string().trim().max(1000),
  /** 관리자 입력(KST → UTC) */
  dueAt: isoDateTimeSchema,
});

export type AssignmentRequest = z.infer<typeof assignmentRequestSchema>;

/** 19번 `Assignment` (차수 순) */
export const assignmentSchema = assignmentRequestSchema.extend({
  id: idSchema,
  /** 서버가 매긴다 */
  round: z.int().min(1),
  /** DROPPED 제외 */
  submittedCount: z.int().min(0),
  studentCount: z.int().min(0),
});

export type Assignment = z.infer<typeof assignmentSchema>;
