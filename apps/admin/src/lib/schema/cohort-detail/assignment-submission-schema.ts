import { ASSIGNMENT_SUBMISSION_SOURCES } from '@repo/db/constants';
import { adminRefSchema, idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 19번 `AssignmentSubmissionRow` (DROPPED 제외 전원, 이름순) */
export const assignmentSubmissionRowSchema = z.object({
  studentId: idSchema,
  studentName: z.string(),
  submitted: z.boolean(),
  submittedAt: isoDateTimeSchema.nullable(),
  /** STUDENT는 2차 */
  source: z.enum(ASSIGNMENT_SUBMISSION_SOURCES).nullable(),
  checkedBy: adminRefSchema.nullable(),
  file: z.object({ fileName: z.string(), size: z.int().min(0) }).nullable(),
});

export type AssignmentSubmissionRow = z.infer<typeof assignmentSubmissionRowSchema>;

/** 19번 `UpdateSubmissionRequest` (PUT /api/assignments/[id]/submissions/[studentId]) */
export const updateSubmissionRequestSchema = z.object({ submitted: z.boolean() });

export type UpdateSubmissionRequest = z.infer<typeof updateSubmissionRequestSchema>;

/** 19번 GET /api/assignments/[id]/submissions/[studentId]/file 응답 (GET presigned, 5분) */
export const submissionFileUrlResponseSchema = z.object({
  url: z.string(),
  expiresAt: isoDateTimeSchema,
});

export type SubmissionFileUrlResponse = z.infer<typeof submissionFileUrlResponseSchema>;
