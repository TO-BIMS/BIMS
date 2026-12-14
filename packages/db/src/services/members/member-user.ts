import mongoose, { type Types } from 'mongoose';

import type { MemberStatus } from '../../constants';
import { getMongoDb } from '../../lib/connect';

/** 회원 `user` 문서(Better Auth 컬렉션, 01번). 이 저장소 코드가 읽는 필드만 적는다 */
export type MemberUserDoc = {
  _id: Types.ObjectId;
  email: string;
  /** 닉네임 */
  name: string;
  /** 프로필 이미지 키(profile/·seed/) */
  image?: string | null;
  status?: MemberStatus;
  ban?: {
    reason: string;
    bannedBy: Types.ObjectId;
    bannedAt: Date;
    expiresAt?: Date | null;
  } | null;
  withdrawnAt?: Date | null;
  isDemo?: boolean;
  createdAt: Date;
  updatedAt?: Date;
};

/** 회원 user 컬렉션 (네이티브 드라이버라 문자열 id를 자동 변환하지 않는다 → toObjectId) */
export const memberUsers = () => getMongoDb().collection<MemberUserDoc>('user');

/** 문자열 id → ObjectId. 앱이 mongodb를 직접 의존하지 않게 여기서 만든다 */
export const toObjectId = (id: string) => new mongoose.Types.ObjectId(id);

/** 작성자 id들 → user 문서 Map (한 번에 조회). null·중복 id는 건너뛴다 */
export const findMemberUsers = async (ids: readonly (Types.ObjectId | null | undefined)[]) => {
  const unique = [...new Set(ids.filter((id) => id).map(String))];
  const users =
    unique.length === 0
      ? []
      : await memberUsers()
          .find({ _id: { $in: unique.map(toObjectId) } })
          .toArray();
  return new Map(users.map((user) => [String(user._id), user]));
};
