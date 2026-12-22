import 'server-only';

import { findMemberUsers, getMemberBadges, type BoardPostDoc } from '@repo/db';

import type { BoardAuthor } from '@/lib/schema/board';
import { publicUrl } from '@/lib/storage';

type Authored = Pick<BoardPostDoc, 'authorId' | 'authorWithdrawn'>;

const WITHDRAWN_AUTHOR: BoardAuthor = { nickname: null, badges: [], withdrawn: true, image: null };

/**
 * 글·댓글 작성자 표시 (10번 "작성자 표시"). 작성자를 모아 user·뱃지를 한 번에 조회한다.
 * 돌려준 함수에 글·댓글을 넣으면 BoardAuthor가 나온다. 밴 상태·이메일은 담지 않는다.
 */
export const loadBoardAuthors = async (items: readonly Authored[]) => {
  const users = await findMemberUsers(items.map((item) => item.authorId));
  const badges = await getMemberBadges([...users.values()]);
  return (item: Authored): BoardAuthor => {
    const user = item.authorId ? users.get(String(item.authorId)) : undefined;
    if (item.authorWithdrawn || !user || user.withdrawnAt) return WITHDRAWN_AUTHOR;
    return {
      nickname: user.name,
      badges: badges.get(String(user._id)) ?? [],
      withdrawn: false,
      image: user.image ? publicUrl(user.image) : null,
    };
  };
};

/** 로그인 회원이 작성자인지. 비로그인·탈퇴 작성자는 false */
export const isAuthor = (item: Authored, viewerId: string | null | undefined) =>
  Boolean(viewerId && item.authorId && String(item.authorId) === viewerId);
