import { inviteInfoSchema } from './invite-info-schema';
import { linkInviteRequestSchema } from './link-invite-request-schema';

describe('06번 web', () => {
  it('InviteInfo: 정상 예시', () => {
    expect(
      inviteInfoSchema.safeParse({
        state: 'VALID',
        cohortName: 'FE 16기',
        cohortBadge: 'FE 16',
        expiresAt: '2027-01-08T00:00:00.000Z',
        linkedToMe: false,
        needsEmailCode: true,
      }).success,
    ).toBe(true);
  });

  it('LinkInviteRequest: 전화번호는 숫자만, 성별 2개 값, 동의 true', () => {
    const parsed = linkInviteRequestSchema.parse({
      phone: '010-1234-5678',
      gender: 'FEMALE',
      agreeLink: true,
    });
    expect(parsed.phone).toBe('01012345678');
    expect(
      linkInviteRequestSchema.safeParse({ phone: '01012345678', gender: 'OTHER', agreeLink: true })
        .success,
    ).toBe(false);
    expect(
      linkInviteRequestSchema.safeParse({ phone: '01012345678', gender: 'MALE', agreeLink: false })
        .success,
    ).toBe(false);
  });
});
