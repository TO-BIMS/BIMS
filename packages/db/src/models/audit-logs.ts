import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { ADMIN_ROLES, AUDIT_ACTIONS } from '../constants/enums';

/** 감사 로그. 추가만 하고 수정·삭제하지 않는다 (20번) */
const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, required: true },
    /** 기록 시점의 이름·역할 */
    actorName: { type: String, required: true },
    actorRole: { type: String, enum: ADMIN_ROLES, required: true },
    action: { type: String, enum: AUDIT_ACTIONS, required: true },
    targetId: { type: Schema.Types.ObjectId },
    /** 화면에 보이는 한 문장. 이메일·전화번호 금지 */
    summary: { type: String, required: true },
  },
  { timestamps: true, collection: 'audit_logs' },
);

auditLogSchema.index({ createdAt: -1 });

export type AuditLogDoc = InferSchemaType<typeof auditLogSchema>;
export const AuditLog =
  (mongoose.models.AuditLog as Model<AuditLogDoc>) ?? mongoose.model('AuditLog', auditLogSchema);
