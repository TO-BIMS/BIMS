import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { COHORT_STATUSES, RECRUIT_OPTIONS, WEEKDAYS } from '../constants/enums';

const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;

const cohortSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    number: { type: Number, required: true },
    name: { type: String, required: true },
    capacity: { type: Number, required: true },
    recruitStartAt: { type: Date, required: true },
    recruitEndAt: { type: Date, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: COHORT_STATUSES, required: true },
    /** 상세 페이지 표시용 수업 시간 (KST). 출결 판정은 schedules 기준 */
    classTime: {
      days: [{ type: String, enum: WEEKDAYS }],
      start: { type: String, match: HH_MM, required: true },
      end: { type: String, match: HH_MM, required: true },
    },
    instructors: [
      new Schema(
        {
          name: { type: String, required: true },
          imageKey: { type: String, required: true },
          order: { type: Number, default: 0 },
        },
        { _id: false },
      ),
    ],
    /** 담당 클래스 매니저(manager)·담당 관리자(admin) 계정 (04번) */
    classManagerIds: [{ type: Schema.Types.ObjectId }],
    adminIds: [{ type: Schema.Types.ObjectId }],
    options: {
      portfolio: { type: String, enum: RECRUIT_OPTIONS, default: 'OFF' },
      essay: { type: String, enum: RECRUIT_OPTIONS, default: 'OFF' },
    },
    /** 첫 신청 시각. 이후 옵션 변경 불가 */
    optionsLockedAt: { type: Date },
  },
  { timestamps: true, collection: 'cohorts' },
);

// 409 COHORT_NUMBER_TAKEN을 동시 요청에서도 지킨다. courseId만 쓰는 조회도 이 인덱스를 쓴다 (01번)
cohortSchema.index({ courseId: 1, number: 1 }, { unique: true });

export type CohortDoc = InferSchemaType<typeof cohortSchema>;
export const Cohort =
  (mongoose.models.Cohort as Model<CohortDoc>) ?? mongoose.model('Cohort', cohortSchema);
