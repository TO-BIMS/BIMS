import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  BoardReport,
  connectDB,
  getMongoDb,
  memberUsers,
  Student,
} from '@repo/db';

import { auth } from '@/lib/auth';
import { removeObjects } from '@/lib/storage';

import { findMemberUser } from './me';

const invalidPassword = () =>
  new ApiError(400, 'INVALID_PASSWORD', '비밀번호가 올바르지 않습니다.');

/** 회원 credential 계정의 비밀번호가 맞는지 (Better Auth와 같은 해시 확인) */
const verifyPassword = async (userId: unknown, password: string) => {
  const account = await getMongoDb()
    .collection<{ password?: string }>('account')
    .findOne({ userId, providerId: 'credential' }, { projection: { password: 1 } });
  if (!account?.password) return false;
  const ctx = await auth.$context;
  return ctx.password.verify({ hash: account.password, password });
};

/**
 * DELETE /api/me 회원 탈퇴 (10번 "회원 탈퇴", 순서대로).
 * DB 변경(1·3·4단계)은 트랜잭션 하나로 묶고, R2 삭제(2단계)는 커밋 뒤에 한다(00번).
 */
// SPEC: 10 PM 결정(2026-12-14) 데모 계정은 비밀번호 확인보다 먼저 403 DEMO_ACCOUNT_LOCKED
export const withdrawMember = async (userId: string, password: string) => {
  const user = await findMemberUser(userId);
  if (user.isDemo) throw apiErrors.demoAccountLocked();
  if (!(await verifyPassword(user._id, password))) throw invalidPassword();

  const posts = await BoardPost.find({ authorId: user._id }, { imageKeys: 1 }).lean();
  const imageKeys = posts.flatMap((post) => post.imageKeys);
  if (user.image) imageKeys.push(user.image);

  const now = new Date();
  const db = getMongoDb();
  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    // 1. 글·댓글은 남기고 작성자만 끊는다. "(수정됨)"이 붙지 않게 updatedAt은 그대로 둔다
    const withdrawn = { $set: { authorId: null, authorWithdrawn: true } };
    await BoardPost.updateMany({ authorId: user._id }, withdrawn, { session, timestamps: false });
    await BoardComment.updateMany({ authorId: user._id }, withdrawn, {
      session,
      timestamps: false,
    });
    // 회원이 한 신고는 기록을 남기고 신고자만 끊는다 (10번 "신고", 2026-12-16)
    await BoardReport.updateMany(
      { reporterId: user._id },
      { $set: { reporterId: null } },
      { session, timestamps: false },
    );
    // 3. 계정 연결 해제 (수강생·출결 기록은 유지)
    await Student.updateMany(
      { userId: user._id },
      { $set: { userId: null }, $unset: { linkedAt: 1 } },
      { session },
    );
    // 4. 같은 이메일·닉네임으로 재가입할 수 있게 비우고, 밴 기록·세션·비밀번호 해시를 지운다
    await memberUsers().updateOne(
      { _id: user._id },
      {
        $set: {
          withdrawnAt: now,
          email: `withdrawn+${userId}@deleted.local`,
          name: `withdrawn-${userId}`,
          image: null,
          status: 'ACTIVE',
          updatedAt: now,
        },
        $unset: { ban: 1 },
      },
      { session },
    );
    await db.collection('session').deleteMany({ userId: user._id }, { session });
    await db
      .collection('account')
      .updateMany({ userId: user._id }, { $unset: { password: 1 } }, { session });
  });

  // 2. 프로필·글 이미지 R2 삭제 (본문 자리는 toDisplayHtml이 "삭제된 이미지"로 바꾼다)
  await removeObjects(imageKeys);
  return { ok: true as const };
};
