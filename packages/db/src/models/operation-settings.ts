import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { DEFAULT_OPERATION_SETTINGS } from '../constants/limits';

/** 운영 설정. 문서는 하나뿐이고 없으면 기본값을 쓴다 (20번) */
const operationSettingsSchema = new Schema(
  {
    key: { type: String, enum: ['default'], default: 'default', unique: true },
    attendanceRateMin: { type: Number, default: DEFAULT_OPERATION_SETTINGS.attendanceRateMin },
    consecutiveAbsenceAlert: {
      type: Number,
      default: DEFAULT_OPERATION_SETTINGS.consecutiveAbsenceAlert,
    },
    lateCountAlert: { type: Number, default: DEFAULT_OPERATION_SETTINGS.lateCountAlert },
    updatedBy: { type: Schema.Types.ObjectId },
  },
  { timestamps: true, collection: 'operation_settings' },
);

export type OperationSettingsDoc = InferSchemaType<typeof operationSettingsSchema>;
export const OperationSettings =
  (mongoose.models.OperationSettings as Model<OperationSettingsDoc>) ??
  mongoose.model('OperationSettings', operationSettingsSchema);
