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
 * 관리자 데모 계정은 초기화 대상이 아니다(17번). _id 기준 upsert로 정보와 비밀번호만 맞추고
 * 세션은 건드리지 않는다.
 */
export const upsertAdminUsers = async (
  db: Db,
  users: SeedAuthUser[],
  password: string,
  now: Date,
): Promise<number> => {
  const c = ADMIN_COLLECTIONS;
  for (const user of users) {
    const doc = toUserDoc(user, now);
    // 같은 이메일의 다른 계정이 있으면 unique 충돌이 나므로 먼저 지운다
    const conflict = await db
      .collection(c.user)
      .findOne({ email: doc.email, _id: { $ne: doc._id } });
    if (conflict) {
      await db.collection(c.account).deleteMany({ userId: conflict._id });
      await db.collection(c.session).deleteMany({ userId: conflict._id });
      await db.collection(c.user).deleteOne({ _id: conflict._id });
    }
    await db
      .collection(c.user)
      .replaceOne({ _id: doc._id }, { ...doc, banned: false }, { upsert: true });
    await db.collection(c.account).updateOne(
      { userId: doc._id, providerId: 'credential' },
      {
        $set: { password: await hashPassword(password), updatedAt: now },
        $setOnInsert: { accountId: String(doc._id), createdAt: now },
      },
      { upsert: true },
    );
  }
  return users.length;
};

/** 시드 회원은 지우고 다시 넣는다(세션 포함). 시드가 아닌 회원은 건드리지 않는다 */
export const replaceMemberUsers = async (
  db: Db,
  users: SeedAuthUser[],
  password: string,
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
      password: await hashPassword(password),
      createdAt: user.createdAt,
      updatedAt: now,
    });
  }
  await db.collection(c.account).insertMany(accounts);
  return users.length;
};
