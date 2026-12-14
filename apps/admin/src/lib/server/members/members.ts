import 'server-only';

import { ApiError, apiErrors, buildPageMeta } from '@repo/api';
import { connectDB, getMemberBadges, memberUsers, toObjectId, type MemberUserDoc } from '@repo/db';
import { isBannedMember } from '@repo/db/constants';
import type { z } from 'zod';

import { memberListQuerySchema, type BanRequest, type MemberListItem } from '@/lib/schema/members';
import { toKstDate } from '@/lib/utils/date';
import { escapeRegex } from '@/lib/utils/text';

type ListQuery = z.infer<typeof memberListQuerySchema>;

/** 밴 만료를 반영한 상태 조건 (예약 작업이 없어 조회 시 계산, 00번) */
const statusFilter = (status: ListQuery['status'], now: Date) => {
  const banActive = [{ 'ban.expiresAt': null }, { 'ban.expiresAt': { $gt: now } }];
  if (status === 'BANNED') return { status: 'BANNED' as const, $or: banActive };
  if (status === 'ACTIVE') {
    return { $or: [{ status: { $ne: 'BANNED' as const } }, { 'ban.expiresAt': { $lte: now } }] };
  }
  return {};
};

const toListItem = (user: MemberUserDoc, badges: string[], now: Date): MemberListItem => {
  const banned = isBannedMember(user, now);
  return {
    id: String(user._id),
    email: user.email,
    nickname: user.name,
    badges,
    status: banned ? 'BANNED' : 'ACTIVE',
    ban:
      banned && user.ban
        ? {
            reason: user.ban.reason,
            bannedAt: user.ban.bannedAt.toISOString(),
            expiresAt: user.ban.expiresAt?.toISOString() ?? null,
          }
        : null,
    isDemo: user.isDemo ?? false,
    createdAt: user.createdAt.toISOString(),
  };
};

/** GET /api/members: 탈퇴 제외, 가입 최신순 */
export const listMembers = async ({ page, limit, status, q }: ListQuery, now = new Date()) => {
  await connectDB();
  const pattern = q ? { $regex: escapeRegex(q), $options: 'i' } : undefined;
  const filter = {
    withdrawnAt: null,
    $and: [
      statusFilter(status, now),
      pattern ? { $or: [{ email: pattern }, { name: pattern }] } : {},
    ],
  };
  const [users, total] = await Promise.all([
    memberUsers()
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    memberUsers().countDocuments(filter),
  ]);
  const badges = await getMemberBadges(users, now);
  return {
    data: users.map((user) => toListItem(user, badges.get(String(user._id)) ?? [], now)),
    page: buildPageMeta({ page, limit, total }),
  };
};

const findMember = async (id: string) => {
  await connectDB();
  const user = await memberUsers().findOne({ _id: toObjectId(id), withdrawnAt: null });
  if (!user) throw apiErrors.notFound();
  return user;
};

// SPEC: 10 PM 결정(2026-12-14) ban·unban 409는 code CONFLICT, 문구는 아래. 밴이 만료된 회원은 "밴 아님"
const alreadyBanned = () => new ApiError(409, 'CONFLICT', '이미 이용이 제한된 회원입니다.');
const notBanned = () => new ApiError(409, 'CONFLICT', '이용이 제한된 회원이 아닙니다.');

/** POST /api/members/[id]/ban. expiresAt 날짜(KST) 23:59:59.999까지 (00번 "시간") */
export const banMember = async (
  id: string,
  adminId: string,
  body: BanRequest,
  now = new Date(),
) => {
  // SPEC: 10 PM 결정(2026-12-14) 오늘(KST)까지 허용, 과거 날짜는 400 fields.expiresAt
  if (body.expiresAt && body.expiresAt < toKstDate(now.toISOString())) {
    throw apiErrors.validation({ expiresAt: '오늘 이후 날짜를 선택해 주세요.' });
  }
  const user = await findMember(id);
  if (isBannedMember(user, now)) throw alreadyBanned();
  const expiresAt = body.expiresAt ? new Date(`${body.expiresAt}T23:59:59.999+09:00`) : null;
  await memberUsers().updateOne(
    { _id: user._id },
    {
      $set: {
        status: 'BANNED',
        ban: { reason: body.reason, bannedBy: toObjectId(adminId), bannedAt: now, expiresAt },
        updatedAt: now,
      },
    },
  );
  return { ok: true as const };
};

/** POST /api/members/[id]/unban */
export const unbanMember = async (id: string, now = new Date()) => {
  const user = await findMember(id);
  if (!isBannedMember(user, now)) throw notBanned();
  await memberUsers().updateOne(
    { _id: user._id },
    { $set: { status: 'ACTIVE', updatedAt: now }, $unset: { ban: '' } },
  );
  return { ok: true as const };
};
