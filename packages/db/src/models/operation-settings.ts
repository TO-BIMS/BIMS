import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { ADMIN_PERMISSIONS } from '../constants/enums';
import { DEFAULT_OPERATION_SETTINGS } from '../constants/limits';

const rolePermissionsSchema = new Schema(
  {
    admin: { type: [String], enum: ADMIN_PERMISSIONS, required: true },
    manager: { type: [String], enum: ADMIN_PERMISSIONS, required: true },
  },
  { _id: false },
);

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
    // 하위 스키마로 둬야 저장한 적이 없을 때 빈 배열이 생기지 않는다 (21번)
    rolePermissions: { type: rolePermissionsSchema },
    updatedBy: { type: Schema.Types.ObjectId },
  },
  { timestamps: true, collection: 'operation_settings' },
);

export type OperationSettingsDoc = InferSchemaType<typeof operationSettingsSchema>;
export const OperationSettings =
  (mongoose.models.OperationSettings as Model<OperationSettingsDoc>) ??
  mongoose.model('OperationSettings', operationSettingsSchema);
