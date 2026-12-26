import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { connectDB, getMemberBadges, memberUsers, toObjectId, type MemberUserDoc } from '@repo/db';
import { isBannedMember, NICKNAME_COLLATION, NICKNAME_TAKEN_MESSAGE } from '@repo/db/constants';

import type { Me, UpdateMeRequest } from '@/lib/schema/me';
import { commitUpload, publicUrl, removeObjects } from '@/lib/storage';

const nicknameTaken = () => new ApiError(409, 'NICKNAME_TAKEN', NICKNAME_TAKEN_MESSAGE);

/** 탈퇴하지 않은 회원 문서. 세션이 남아 있어도 문서가 없으면 401 */
export const findMemberUser = async (userId: string): Promise<MemberUserDoc> => {
  await connectDB();
  const user = await memberUsers().findOne({ _id: toObjectId(userId), withdrawnAt: null });
  if (!user) throw apiErrors.unauthenticated();
  return user;
};

/** GET /api/me 응답 (10번 `Me`). phone·gender·밴 사유는 담지 않는다 */
export const toMe = async (user: MemberUserDoc, now = new Date()): Promise<Me> => {
  const banned = isBannedMember(user, now);
  const badges = await getMemberBadges([user], now);
  return {
    id: String(user._id),
    email: user.email,
    nickname: user.name,
    image: user.image ? publicUrl(user.image) : null,
    badges: badges.get(String(user._id)) ?? [],
    status: banned ? 'BANNED' : 'ACTIVE',
    ban: banned ? { expiresAt: user.ban?.expiresAt?.toISOString() ?? null } : null,
    isDemo: user.isDemo ?? false,
  };
};

const isDuplicateKeyError = (error: unknown) => (error as { code?: number }).code === 11000;

/** PATCH /api/me: 닉네임(가입과 같은 규칙·대소문자 무시 중복 검사), 프로필 이미지 교체·삭제 */
export const updateMe = async (userId: string, body: UpdateMeRequest) => {
  const user = await findMemberUser(userId);
  const $set: Partial<Pick<MemberUserDoc, 'name' | 'image'>> = {};

  if (body.nickname !== undefined && body.nickname !== user.name) {
    const taken = await memberUsers().findOne(
      { name: body.nickname, _id: { $ne: user._id } },
      { collation: NICKNAME_COLLATION, projection: { _id: 1 } },
    );
    if (taken) throw nicknameTaken();
    $set.name = body.nickname;
  }
  if (body.image !== undefined) {
    $set.image = body.image === null ? null : await commitUpload(body.image, 'PROFILE');
  }

  if (Object.keys($set).length > 0) {
    try {
      await memberUsers().updateOne(
        { _id: user._id },
        { $set: { ...$set, updatedAt: new Date() } },
      );
    } catch (error) {
      // 검사와 저장 사이에 같은 닉네임이 먼저 저장된 경우 (user.name unique 인덱스)
      throw isDuplicateKeyError(error) ? nicknameTaken() : error;
    }
  }
  // 이미지 교체·삭제 시 이전 파일 삭제 (12번 "profile/")
  if ($set.image !== undefined && user.image && user.image !== $set.image) {
    await removeObjects([user.image]);
  }
  return toMe({ ...user, ...$set });
};
