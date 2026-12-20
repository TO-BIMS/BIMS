import { hashPassword } from 'better-auth/crypto';

import type { getMongoDb } from '../lib/connect';
import type { SeedAuthUser } from './build-seed';

type Db = ReturnType<typeof getMongoDb>;

// Better Auth 컬렉션에 시드 계정을 직접 넣는다(Better Auth 인스턴스는 앱 쪽에 있어 import하지 않는다).
// 문서 모양은 @better-auth/mongo-adapter가 만드는 것과 같다:
// - user: _id(ObjectId), name, email, emailVerified, image, createdAt, updatedAt + 추가 필드
// - account: providerId 'credential', accountId(= user id 문자열), userId(ObjectId), password(scrypt 해시)

type AuthCollections = { user: string; account: string; session: string };

export const MEMBER_COLLECTIONS: AuthCollections = {
  user: 'user',
  account: 'account',
  session: 'session',
};

export const ADMIN_COLLECTIONS: AuthCollections = {
  user: 'admin_user',
  account: 'admin_account',
  session: 'admin_session',
};

const toUserDoc = (user: SeedAuthUser, now: Date) => {
  const { _id, email, name, createdAt, ...extra } = user;
  return {
    _id,
    name,
    email,
    emailVerified: false,
    image: null,
    createdAt,
    updatedAt: now,
    ...extra,
  };
};

/**
 * 관리자 계정을 시드 상태로 되돌린다(17번 초기화와 같은 동작).
 * 1. 시드 데모 계정이 아닌 admin_user(방문자가 만든 관리자 등)는 계정·세션째 삭제한다.
 * 2. 데모 계정은 지우지 않고 _id 기준으로 원래 상태로 덮어쓴다
 *    (이메일·이름·역할·isDemo·활성 상태(banned false)·비밀번호 해시). 세션은 건드리지 않는다.
 */
export const resetAdminUsers = async (
  db: Db,
  users: SeedAuthUser[],
  passwordFor: (user: SeedAuthUser) => string,
  now: Date,
): Promise<{ kept: number; removed: number }> => {
  const c = ADMIN_COLLECTIONS;
  const seedIds = users.map((u) => u._id);
  const others = await db
    .collection(c.user)
    .find({ _id: { $nin: seedIds } }, { projection: { _id: 1 } })
    .toArray();
  const otherIds = others.map((u) => u._id);
  if (otherIds.length > 0) {
    await db.collection(c.session).deleteMany({ userId: { $in: otherIds } });
    await db.collection(c.account).deleteMany({ userId: { $in: otherIds } });
    await db.collection(c.user).deleteMany({ _id: { $in: otherIds } });
  }

  for (const user of users) {
    const doc = toUserDoc(user, now);
    await db
      .collection(c.user)
      .replaceOne({ _id: doc._id }, { ...doc, banned: false }, { upsert: true });
    await db.collection(c.account).updateOne(
      { userId: doc._id, providerId: 'credential' },
      {
        $set: { password: await hashPassword(passwordFor(user)), updatedAt: now },
        $setOnInsert: { accountId: String(doc._id), createdAt: now },
      },
      { upsert: true },
    );
  }
  return { kept: users.length, removed: otherIds.length };
};

/** 회원을 모두 지운다(세션·계정 포함). 데모 초기화 전용 */
export const deleteAllMembers = async (db: Db): Promise<void> => {
  await db.collection(MEMBER_COLLECTIONS.session).deleteMany({});
  await db.collection(MEMBER_COLLECTIONS.account).deleteMany({});
  await db.collection(MEMBER_COLLECTIONS.user).deleteMany({});
};

/** 시드 회원은 지우고 다시 넣는다(세션 포함). 시드가 아닌 회원은 건드리지 않는다 */
export const replaceMemberUsers = async (
  db: Db,
  users: SeedAuthUser[],
  passwordFor: (user: SeedAuthUser) => string,
  now: Date,
): Promise<number> => {
  const c = MEMBER_COLLECTIONS;
  const ids = users.map((u) => u._id);
  const emails = users.map((u) => u.email);
  const stale = await db
    .collection(c.user)
    .find({ $or: [{ _id: { $in: ids } }, { email: { $in: emails } }] }, { projection: { _id: 1 } })
    .toArray();
  const staleIds = stale.map((u) => u._id);
  await db.collection(c.session).deleteMany({ userId: { $in: staleIds } });
  await db.collection(c.account).deleteMany({ userId: { $in: staleIds } });
  await db.collection(c.user).deleteMany({ _id: { $in: staleIds } });

  await db.collection(c.user).insertMany(users.map((u) => toUserDoc(u, now)));
  const accounts = [];
  for (const user of users) {
    accounts.push({
      accountId: String(user._id),
      providerId: 'credential',
      userId: user._id,
      password: await hashPassword(passwordFor(user)),
      createdAt: user.createdAt,
      updatedAt: now,
    });
  }
  await db.collection(c.account).insertMany(accounts);
  return users.length;
};
