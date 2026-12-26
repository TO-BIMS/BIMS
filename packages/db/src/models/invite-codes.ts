import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

// TTL로 지우지 않는다(관리자 화면에 "만료" 상태를 보여야 함). 상태는 계산: 사용됨 > 무효 > 만료 > 유효.
const inviteCodeSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date },
    usedBy: { type: Schema.Types.ObjectId },
    /** 재발급·합격 취소·DROP 시 */
    revokedAt: { type: Date },
    /** 초대 메일이 가지 않은 시각. 있으면 재발송 60초 제한을 걸지 않는다 */
    emailFailedAt: { type: Date },
  },
  { timestamps: true, collection: 'invite_codes' },
);

export type InviteCodeDoc = InferSchemaType<typeof inviteCodeSchema>;
export const InviteCode =
  (mongoose.models.InviteCode as Model<InviteCodeDoc>) ??
  mongoose.model('InviteCode', inviteCodeSchema);
