import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const cohortQrSchema = new Schema(
  {
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true, unique: true },
    /** 추측 불가한 토큰. 시간 제한 없음 */
    token: { type: String, required: true, unique: true },
    /** 재발급 기록 (제안 기능용, 1차는 비워 둠) */
    rotatedAt: { type: Date },
    rotatedBy: { type: Schema.Types.ObjectId },
  },
  { timestamps: true, collection: 'cohort_qr' },
);

export type CohortQrDoc = InferSchemaType<typeof cohortQrSchema>;
export const CohortQr =
  (mongoose.models.CohortQr as Model<CohortQrDoc>) ?? mongoose.model('CohortQr', cohortQrSchema);
