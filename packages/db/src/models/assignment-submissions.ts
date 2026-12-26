import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { ASSIGNMENT_SUBMISSION_SOURCES } from '../constants/enums';

/** 과제 제출. 문서가 있으면 제출, 없으면 미제출 (19번) */
const assignmentSubmissionSchema = new Schema(
  {
    assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    submittedAt: { type: Date, required: true },
    source: { type: String, enum: ASSIGNMENT_SUBMISSION_SOURCES, required: true },
    /** 제출을 체크한 관리자 */
    checkedBy: { type: Schema.Types.ObjectId },
    /** R2 비공개 버킷 `assignments/` */
    file: {
      type: new Schema(
        {
          key: { type: String, required: true },
          fileName: { type: String, required: true },
          size: { type: Number, required: true },
          mime: { type: String, required: true },
        },
        { _id: false },
      ),
      default: undefined,
    },
  },
  { timestamps: true, collection: 'assignment_submissions' },
);

assignmentSubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

export type AssignmentSubmissionDoc = InferSchemaType<typeof assignmentSubmissionSchema>;
export const AssignmentSubmission =
  (mongoose.models.AssignmentSubmission as Model<AssignmentSubmissionDoc>) ??
  mongoose.model('AssignmentSubmission', assignmentSubmissionSchema);
