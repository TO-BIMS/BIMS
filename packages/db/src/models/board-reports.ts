import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { BOARD_REPORT_STATUSES, BOARD_REPORT_TARGET_TYPES } from '../constants/enums';

/** 게시판 글·댓글 신고 (01번 `board_reports`, 처리 규칙은 10번 "신고") */
const boardReportSchema = new Schema(
  {
    targetType: { type: String, enum: BOARD_REPORT_TARGET_TYPES, required: true },
    /** 신고한 글 또는 댓글 */
    targetId: { type: Schema.Types.ObjectId, required: true },
    /** 글 신고면 targetId와 같고, 댓글 신고면 그 댓글이 달린 글 */
    postId: { type: Schema.Types.ObjectId, required: true },
    /** 신고한 회원(user._id). 탈퇴 시 null */
    reporterId: { type: Schema.Types.ObjectId, default: null },
    /** 평문 1~300자 */
    reason: { type: String, required: true },
    status: { type: String, enum: BOARD_REPORT_STATUSES, default: 'PENDING' },
    /** 처리한 관리자(admin_user._id)와 시각 */
    handledBy: { type: Schema.Types.ObjectId },
    handledAt: { type: Date },
  },
  { timestamps: true, collection: 'board_reports' },
);

// 같은 회원은 같은 대상을 한 번만 신고한다. 탈퇴로 reporterId가 null이 된 기록은 제외
boardReportSchema.index(
  { targetType: 1, targetId: 1, reporterId: 1 },
  { unique: true, partialFilterExpression: { reporterId: { $type: 'objectId' } } },
);
boardReportSchema.index({ status: 1, createdAt: -1 });

export type BoardReportDoc = InferSchemaType<typeof boardReportSchema>;
export const BoardReport =
  (mongoose.models.BoardReport as Model<BoardReportDoc>) ??
  mongoose.model('BoardReport', boardReportSchema);
