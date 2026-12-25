import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import {
  DROP_TYPES,
  STUDENT_GENDERS,
  STUDENT_INFO_FIELDS,
  STUDENT_STATUSES,
} from '../constants/enums';
import { consentSchema } from './consent';

// 수강을 확정한 사람만 문서가 있다. 확정 대기자는 applications에만 있다 (01번, 2026-12-26)
const studentSchema = new Schema(
  {
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true, index: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    /** 수강 확정 시 입력. 수강생 API에 노출 금지 */
    phone: { type: String },
    gender: { type: String, enum: STUDENT_GENDERS },
    /** 연결된 회원(user._id). 연결을 해제했거나 탈퇴하면 null */
    userId: { type: Schema.Types.ObjectId, default: null, index: true },
    linkedAt: { type: Date },
    status: { type: String, enum: STUDENT_STATUSES, default: 'ENROLLED' },
    drop: {
      type: new Schema(
        {
          type: { type: String, enum: DROP_TYPES, required: true },
          reason: { type: String, required: true },
          droppedBy: { type: Schema.Types.ObjectId, required: true },
          droppedAt: { type: Date, required: true },
          /** 하차 복귀 시 채운다. drop 기록은 지우지 않는다(07번) */
          restoredBy: { type: Schema.Types.ObjectId },
          restoredAt: { type: Date },
        },
        { _id: false },
      ),
      default: undefined,
    },
    statusHistory: [
      new Schema(
        {
          from: { type: String, enum: STUDENT_STATUSES, required: true },
          to: { type: String, enum: STUDENT_STATUSES, required: true },
          by: { type: Schema.Types.ObjectId, required: true },
          at: { type: Date, required: true },
          reason: { type: String },
        },
        { _id: false },
      ),
    ],
    /** 관리자가 수강생 정보를 고친 기록(07번). from·to는 바뀌기 전·후 값(없으면 null) */
    infoHistory: [
      new Schema(
        {
          field: { type: String, enum: STUDENT_INFO_FIELDS, required: true },
          from: { type: String, default: null },
          to: { type: String, default: null },
          by: { type: Schema.Types.ObjectId, required: true },
          at: { type: Date, required: true },
        },
        { _id: false },
      ),
    ],
    linkConsent: { type: consentSchema, default: undefined },
    /** 관리자 메모(특이사항, 07번, 2026-12-16). 관리자에게만 보인다 */
    memos: [
      new Schema({
        content: { type: String, required: true },
        by: { type: Schema.Types.ObjectId, required: true },
        at: { type: Date, required: true },
      }),
    ],
  },
  { timestamps: true, collection: 'students' },
);

export type StudentDoc = InferSchemaType<typeof studentSchema>;
export const Student =
  (mongoose.models.Student as Model<StudentDoc>) ?? mongoose.model('Student', studentSchema);
