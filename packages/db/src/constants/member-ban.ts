import type { MemberStatus } from './enums';

export type MemberBanState = {
  status?: MemberStatus | string | null;
  ban?: { expiresAt?: Date | null } | null;
};

/**
 * 지금 밴 중인 회원인지 (10번 "밴"). status가 없으면 ACTIVE로 본다.
 * 예약 작업이 없으므로 expiresAt이 지났으면 저장된 status와 상관없이 ACTIVE로 본다(00번).
 */
export const isBannedMember = (user: MemberBanState, now: Date = new Date()): boolean => {
  if (user.status !== 'BANNED') return false;
  const expiresAt = user.ban?.expiresAt;
  return !expiresAt || expiresAt.getTime() > now.getTime();
};
