import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

// 예약 작업이 겹쳐 실행되지 않게 하는 잠금 (01번 job_locks, 17번 데모 초기화). 초기화·시드 대상이 아니다.
const jobLockSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    /** 이 시각이 지나면 다른 실행이 가져갈 수 있다 */
    expiresAt: { type: Date, required: true },
  },
  { collection: 'job_locks' },
);

export type JobLockDoc = InferSchemaType<typeof jobLockSchema>;
export const JobLock =
  (mongoose.models.JobLock as Model<JobLockDoc>) ?? mongoose.model('JobLock', jobLockSchema);
