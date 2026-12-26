import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

/** 수업 과제. 문서 하나가 차수 하나 (19번) */
const assignmentSchema = new Schema(
  {
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true },
    round: { type: Number, required: true, min: 1 },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    dueAt: { type: Date, required: true },
  },
  { timestamps: true, collection: 'assignments' },
);

assignmentSchema.index({ cohortId: 1, round: 1 }, { unique: true });

export type AssignmentDoc = InferSchemaType<typeof assignmentSchema>;
export const Assignment =
  (mongoose.models.Assignment as Model<AssignmentDoc>) ??
  mongoose.model('Assignment', assignmentSchema);
