import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { SCHEDULE_TYPES } from '../constants/enums';

const scheduleSchema = new Schema(
  {
    /** 공통 일정이면 null */
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', default: null },
    type: { type: String, enum: SCHEDULE_TYPES, required: true },
    title: { type: String, required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    /** [제안] 반복 일정 묶음 (반복은 개별 문서로 펼쳐 저장) */
    recurrenceId: { type: Schema.Types.ObjectId },
    /** 휴강 처리 */
    canceledAt: { type: Date },
  },
  { timestamps: true, collection: 'schedules' },
);

scheduleSchema.index({ cohortId: 1, startAt: 1 });

export type ScheduleDoc = InferSchemaType<typeof scheduleSchema>;
export const Schedule =
  (mongoose.models.Schedule as Model<ScheduleDoc>) ?? mongoose.model('Schedule', scheduleSchema);
