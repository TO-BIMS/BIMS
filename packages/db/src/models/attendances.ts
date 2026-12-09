import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import {
  ATTENDANCE_FINAL_STATUSES,
  ATTENDANCE_SOURCES,
  ENTRY_RESULTS,
  EXIT_RESULTS,
} from '../constants/enums';

// 삭제하지 않는다. 계산 규칙은 08번 명세.
const attendanceSchema = new Schema(
  {
    scheduleId: { type: Schema.Types.ObjectId, ref: 'Schedule', required: true },
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    checkInAt: { type: Date },
    entryResult: { type: String, enum: ENTRY_RESULTS },
    checkOutAt: { type: Date },
    exitResult: { type: String, enum: EXIT_RESULTS },
    finalStatus: { type: String, enum: ATTENDANCE_FINAL_STATUSES, required: true },
    /** 마지막 변경 출처 */
    source: { type: String, enum: ATTENDANCE_SOURCES, required: true },
    history: [
      new Schema(
        {
          field: { type: String, required: true },
          from: { type: Schema.Types.Mixed },
          to: { type: Schema.Types.Mixed },
          by: { type: Schema.Types.ObjectId, required: true },
          at: { type: Date, required: true },
          reason: { type: String },
        },
        { _id: false },
      ),
    ],
  },
  { timestamps: true, collection: 'attendances' },
);

attendanceSchema.index({ scheduleId: 1, studentId: 1 }, { unique: true });

export type AttendanceDoc = InferSchemaType<typeof attendanceSchema>;
export const Attendance =
  (mongoose.models.Attendance as Model<AttendanceDoc>) ??
  mongoose.model('Attendance', attendanceSchema);
