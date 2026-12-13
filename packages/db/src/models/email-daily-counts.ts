import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

// 메일 하루 발송 수 (01번 email_daily_counts, 13번 EMAIL_DAILY_LIMIT). 서버리스라 메모리로 셀 수 없어 DB에 둔다.
const emailDailyCountSchema = new Schema(
  {
    /** KST 날짜 `'YYYY-MM-DD'` */
    date: { type: String, required: true, unique: true },
    /** 그날 발송을 시도한 수 */
    count: { type: Number, required: true, default: 0 },
    /** TTL: 날짜 + 7일 */
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { collection: 'email_daily_counts' },
);

export type EmailDailyCountDoc = InferSchemaType<typeof emailDailyCountSchema>;
export const EmailDailyCount =
  (mongoose.models.EmailDailyCount as Model<EmailDailyCountDoc>) ??
  mongoose.model('EmailDailyCount', emailDailyCountSchema);
