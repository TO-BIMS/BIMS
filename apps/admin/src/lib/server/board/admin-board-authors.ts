import 'server-only';

import { findMemberUsers, getMemberBadges, type BoardPostDoc } from '@repo/db';
import { isBannedMember } from '@repo/db/constants';

import type { AdminBoardAuthor } from '@/lib/schema/board';

type Authored = Pick<BoardPostDoc, 'authorId' | 'authorWithdrawn'>;

const WITHDRAWN_AUTHOR: AdminBoardAuthor = {
  userId: null,
  nickname: null,
  email: null,
  badges: [],
  withdrawn: true,
  status: null,
};

/** 관리자 화면의 작성자 (10번 `AdminBoardAuthor`). 작성자를 모아 user·뱃지를 한 번에 조회한다 */
export const loadAdminBoardAuthors = async (items: readonly Authored[], now = new Date()) => {
  const users = await findMemberUsers(items.map((item) => item.authorId));
  const badges = await getMemberBadges([...users.values()], now);
  return (item: Authored): AdminBoardAuthor => {
    const user = item.authorId ? users.get(String(item.authorId)) : undefined;
    if (item.authorWithdrawn || !user || user.withdrawnAt) return WITHDRAWN_AUTHOR;
    return {
      userId: String(user._id),
      nickname: user.name,
      email: user.email,
      badges: badges.get(String(user._id)) ?? [],
      withdrawn: false,
      status: isBannedMember(user, now) ? 'BANNED' : 'ACTIVE',
    };
  };
};
