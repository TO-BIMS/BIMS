import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { APPLICATION_STATUSES } from '../constants/enums';
import { ESSAY_MAX_LENGTH, NAME_MAX_LENGTH, NAME_MIN_LENGTH } from '../constants/limits';
import { consentSchema } from './consent';

const applicationSchema = new Schema(
  {
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true },
    name: { type: String, required: true, minlength: NAME_MIN_LENGTH, maxlength: NAME_MAX_LENGTH },
    email: { type: String, required: true, lowercase: true, trim: true },
    /** R2 비공개 버킷 `applications/` */
    portfolio: {
      type: new Schema(
        {
          key: { type: String, required: true },
          fileName: { type: String, required: true },
          size: { type: Number, required: true },
          mime: { type: String, required: true },
          deletedAt: { type: Date },
          deleteError: { type: String },
        },
        { _id: false },
      ),
      default: undefined,
    },
    essay: { type: String, maxlength: ESSAY_MAX_LENGTH },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'SUBMITTED' },
    /** 검토를 시작한 관리자. 검토 없이 결정하면 비어 있다 (05번) */
    reviewedBy: { type: Schema.Types.ObjectId },
    reviewedAt: { type: Date },
    decidedBy: { type: Schema.Types.ObjectId },
    decidedAt: { type: Date },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student' },
    consent: { type: consentSchema, required: true },
  },
  { timestamps: true, collection: 'applications' },
);

applicationSchema.index({ cohortId: 1, email: 1 }, { unique: true });

export type ApplicationDoc = InferSchemaType<typeof applicationSchema>;
export const Application =
  (mongoose.models.Application as Model<ApplicationDoc>) ??
  mongoose.model('Application', applicationSchema);
