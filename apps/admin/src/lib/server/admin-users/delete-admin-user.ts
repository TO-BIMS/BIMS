import 'server-only';

import { Cohort, connectDB, getMongoDb, Schedule, toObjectId } from '@repo/db';

import { findEditableAdminUser } from './admin-users';

/**
 * DELETE /api/admin-users/[id] (02번 "관리자 계정 삭제"). 과거 기록에 처리자 이름이 남도록
 * 이름만 "<이름>(삭제됨)"으로 남기고 지운다. 한 트랜잭션으로 한다.
 */
// SPEC: 20 PM 결정(2026-12-16) 감사 로그(ADMIN_USER 삭제)는 #148에서 다른 ADMIN_USER 작업과 함께 붙인다
export const deleteAdminUser = async (id: string) => {
  const user = await findEditableAdminUser(id);
  const adminId = toObjectId(user.id);
  const now = new Date();
  const db = getMongoDb();
  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    // 1. 같은 이메일로 다시 만들 수 있게 이메일을 비운다
    await db.collection('admin_user').updateOne(
      { _id: adminId },
      {
        $set: {
          deletedAt: now,
          email: `deleted+${user.id}@deleted.local`,
          name: `${user.name}(삭제됨)`,
          updatedAt: now,
        },
      },
      { session },
    );
    // 2. 로그인 불가, 모든 기기 로그아웃
    await db.collection('admin_account').deleteMany({ userId: adminId }, { session });
    await db.collection('admin_session').deleteMany({ userId: adminId }, { session });
    // 3. 담당 기수에서 빼고, 그 관리자의 연차·병가 일정을 지운다
    await Cohort.updateMany(
      { $or: [{ classManagerIds: adminId }, { adminIds: adminId }] },
      { $pull: { classManagerIds: adminId, adminIds: adminId } },
      { session },
    );
    await Schedule.deleteMany({ type: 'LEAVE', adminUserId: adminId }, { session });
  });
  return { ok: true as const };
};
