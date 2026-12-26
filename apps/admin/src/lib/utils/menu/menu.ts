import { ADMIN_MENU, type AdminMenuItem } from '@/lib/constants';
import type { AdminMe } from '@/lib/schema/admin-users';

const canSee = ({ access }: AdminMenuItem, me?: AdminMe) => {
  if (!access) return true;
  if (!me) return false;
  if (access === 'super_admin') return me.role === 'super_admin';
  return me.permissions.includes(access);
};

/** 들어갈 수 있는 메뉴만 남긴다. 항목이 모두 빠진 묶음은 제목도 뺀다 (03번). me가 없으면(조회 중) 모든 관리자용만 */
export const getVisibleMenu = (me?: AdminMe) =>
  ADMIN_MENU.map((group) => ({
    ...group,
    items: group.items.filter((item) => canSee(item, me)),
  })).filter((group) => group.items.length > 0);

/** 지금 주소가 속한 메뉴의 href. 여러 개가 맞으면 가장 긴 것(/attendance보다 /attendance/unconfirmed) */
export const getCurrentMenuHref = (pathname: string) => {
  let current: string | undefined;
  for (const { href } of ADMIN_MENU.flatMap((group) => group.items)) {
    const isMatched = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
    if (isMatched && href.length > (current?.length ?? 0)) current = href;
  }
  return current;
};
