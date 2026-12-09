import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const adminLoginFailureSchema = new Schema(
  {
    ip: { type: String, required: true, unique: true },
    /** 연속 실패 횟수 */
    count: { type: Number, default: 0 },
    /** 차단 해제 시각 */
    blockedUntil: { type: Date },
    /** TTL: 마지막 실패 + 1일 */
    purgeAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true, collection: 'admin_login_failures' },
);

export type AdminLoginFailureDoc = InferSchemaType<typeof adminLoginFailureSchema>;
export const AdminLoginFailure =
  (mongoose.models.AdminLoginFailure as Model<AdminLoginFailureDoc>) ??
  mongoose.model('AdminLoginFailure', adminLoginFailureSchema);
