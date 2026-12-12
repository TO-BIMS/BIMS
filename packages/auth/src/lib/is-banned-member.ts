import type { MemberStatus } from '@repo/db/constants';

/** 밴(BANNED) 회원인지 (순수 함수, 테스트 대상). status가 없으면 ACTIVE로 본다 */
export const isBannedMember = (user: { status?: MemberStatus | string | null }): boolean =>
  user.status === 'BANNED';
