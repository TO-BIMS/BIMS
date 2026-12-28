import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

// 이메일 인증번호 (01번 email_verifications, 13번). 다시 받으면 같은 문서를 덮어쓴다.
const emailVerificationSchema = new Schema(
  {
    /** `<용도>:<이메일>` (예: `INQUIRY:hong@example.com`) */
    key: { type: String, required: true, unique: true },
    /** 인증번호의 HMAC. 원래 번호는 저장하지 않는다 */
    codeHash: { type: String, required: true },
    /** 확인을 시도한 수 */
    attempts: { type: Number, required: true, default: 0 },
    /** TTL: 만든 뒤 10분 */
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { collection: 'email_verifications' },
);

export type EmailVerificationDoc = InferSchemaType<typeof emailVerificationSchema>;
export const EmailVerification =
  (mongoose.models.EmailVerification as Model<EmailVerificationDoc>) ??
  mongoose.model('EmailVerification', emailVerificationSchema);
