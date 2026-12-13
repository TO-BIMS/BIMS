import { AT, ID } from '../test-fixtures';
import { banRequestSchema } from './ban-request-schema';
import { memberListItemSchema } from './member-list-item-schema';

describe('10번 회원 관리', () => {
  it('MemberListItem: 밴 정보 null 가능', () => {
    const member = {
      id: ID,
      email: 'a@example.com',
      nickname: '홍길동',
      badges: [],
      status: 'ACTIVE',
      ban: null,
      isDemo: false,
      createdAt: AT,
    };
    expect(memberListItemSchema.safeParse(member).success).toBe(true);
    expect(
      memberListItemSchema.safeParse({
        ...member,
        status: 'BANNED',
        ban: { reason: '도배', bannedAt: AT, expiresAt: null },
      }).success,
    ).toBe(true);
  });

  it('BanRequest: 사유 1~200자, expiresAt은 날짜(생략 = 해제 시까지)', () => {
    expect(banRequestSchema.safeParse({ reason: '도배' }).success).toBe(true);
    expect(banRequestSchema.safeParse({ reason: '도배', expiresAt: '2026-12-31' }).success).toBe(
      true,
    );
    expect(banRequestSchema.safeParse({ reason: '도배', expiresAt: AT }).success).toBe(false);
    expect(banRequestSchema.safeParse({ reason: ' ' }).success).toBe(false);
  });
});
