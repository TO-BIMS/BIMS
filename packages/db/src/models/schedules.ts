import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { SCHEDULE_SOURCES, SCHEDULE_TYPES } from '../constants/enums';

const scheduleSchema = new Schema(
  {
    /** 전체 일정이면 null. CLASS는 필수 (04번) */
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', default: null },
    type: { type: String, enum: SCHEDULE_TYPES, required: true },
    /** LEAVE(연차·병가)의 대상 관리자 */
    adminUserId: { type: Schema.Types.ObjectId },
    /** LEAVE는 저장하지 않는다. 조회할 때 관리자 이름을 넣는다 (04번) */
    title: {
      type: String,
      required(this: { type?: string }) {
        return this.type !== 'LEAVE';
      },
    },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    /** 반복 일정 묶음 (반복은 개별 문서로 펼쳐 저장) */
    recurrenceId: { type: Schema.Types.ObjectId },
    /** 수업 시간이 바뀌면 오늘(KST) 이후의 AUTO만 다시 만든다(04번) */
    source: { type: String, enum: SCHEDULE_SOURCES, default: 'MANUAL' },
    /** 휴강 처리 */
    canceledAt: { type: Date },
  },
  { timestamps: true, collection: 'schedules' },
);

scheduleSchema.index({ cohortId: 1, startAt: 1 });

export type ScheduleDoc = InferSchemaType<typeof scheduleSchema>;
export const Schedule =
  (mongoose.models.Schedule as Model<ScheduleDoc>) ?? mongoose.model('Schedule', scheduleSchema);
