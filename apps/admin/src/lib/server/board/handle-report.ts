import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { BoardComment, BoardPost, BoardReport, connectDB } from '@repo/db';

import { setCommentHidden } from './admin-comments';
import { setPostHidden } from './admin-posts';
import { toAdminReports, type ReportRecord } from './admin-reports';

const alreadyHandled = () => new ApiError(409, 'ALREADY_HANDLED', '이미 처리한 신고입니다.');

const findReport = async (id: string) => {
  await connectDB();
  const report = await BoardReport.findById(id).lean<ReportRecord>();
  if (!report) throw apiErrors.notFound();
  return report;
};

/** 승인: 대상을 숨기고, 같은 대상의 대기 신고도 함께 승인한다 (10번 "신고"). 한 트랜잭션으로 한다 */
export const approveReport = async (id: string, adminId: string) => {
  const { targetType, targetId } = await findReport(id);
  const handled = { status: 'APPROVED' as const, handledBy: adminId, handledAt: new Date() };
  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    const result = await BoardReport.updateOne(
      { _id: id, status: 'PENDING' },
      { $set: handled },
      { session },
    );
    if (result.modifiedCount === 0) throw alreadyHandled();
    await BoardReport.updateMany(
      { targetType, targetId, status: 'PENDING' },
      { $set: handled },
      { session },
    );
    // 이미 삭제된 대상은 신고 상태만 바꾼다
    const target = { _id: targetId, deletedAt: null };
    if (targetType === 'POST' && (await BoardPost.countDocuments(target, { session }))) {
      await setPostHidden(String(targetId), adminId, true, session);
    }
    if (targetType === 'COMMENT' && (await BoardComment.countDocuments(target, { session }))) {
      await setCommentHidden(String(targetId), adminId, true, session);
    }
  });
  const [data] = await toAdminReports([await findReport(id)]);
  return data!;
};

/** 반려: 그 신고만 바꾼다. 글·댓글과 다른 신고는 그대로 */
export const rejectReport = async (id: string, adminId: string) => {
  await findReport(id);
  const result = await BoardReport.updateOne(
    { _id: id, status: 'PENDING' },
    { $set: { status: 'REJECTED', handledBy: adminId, handledAt: new Date() } },
  );
  if (result.modifiedCount === 0) throw alreadyHandled();
  const [data] = await toAdminReports([await findReport(id)]);
  return data!;
};
