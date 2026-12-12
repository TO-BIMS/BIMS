import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

// 공개 POST(신청, 신청용 업로드 발급, 문의) 횟수 제한 기록 (00번 "공개 POST 보호").
// Vercel 서버리스는 요청마다 다른 인스턴스가 처리할 수 있어 메모리가 아닌 DB에 센다.
// SPEC: 01 데이터 모델에 없던 컬렉션. 2026-12-12 PM 확인 후 추가(엔드포인트별로 센다).
const publicFormRateLimitSchema = new Schema(
  {
    /** `<폼 이름>:<IP>` (예: `INQUIRY:203.0.113.7`) */
    key: { type: String, required: true, unique: true },
    /** 현재 창 안의 요청 수 */
    count: { type: Number, required: true, default: 0 },
    /** 현재 창 시작 시각 (서버 시간) */
    windowStart: { type: Date, required: true },
    /** TTL: 창 끝 시각. 지나면 MongoDB가 지운다 */
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { collection: 'public_form_rate_limits' },
);

export type PublicFormRateLimitDoc = InferSchemaType<typeof publicFormRateLimitSchema>;
export const PublicFormRateLimit =
  (mongoose.models.PublicFormRateLimit as Model<PublicFormRateLimitDoc>) ??
  mongoose.model('PublicFormRateLimit', publicFormRateLimitSchema);
