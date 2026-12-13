import { meSchema } from './me-schema';
import { updateMeRequestSchema } from './update-me-request-schema';
import { withdrawRequestSchema } from './withdraw-request-schema';

describe('10번 web 마이페이지', () => {
  const me = {
    id: '6751a1b2c3d4e5f6a7b8c9d0',
    email: 'a@example.com',
    nickname: '홍길동',
    image: null,
    badges: [],
    status: 'ACTIVE',
    ban: null,
    isDemo: false,
  };

  it('Me: phone·gender는 결과에 없다', () => {
    const parsed = meSchema.parse({ ...me, phone: '01012345678', gender: 'MALE' });
    expect(parsed).not.toHaveProperty('phone');
    expect(parsed).not.toHaveProperty('gender');
  });

  it('Me: BANNED는 ban.expiresAt null(해제 시까지) 가능', () => {
    expect(meSchema.safeParse({ ...me, status: 'BANNED', ban: { expiresAt: null } }).success).toBe(
      true,
    );
  });

  it('UpdateMeRequest: 둘 다 생략 가능, image null은 삭제', () => {
    expect(updateMeRequestSchema.safeParse({}).success).toBe(true);
    expect(updateMeRequestSchema.parse({ image: null })).toEqual({ image: null });
    expect(updateMeRequestSchema.safeParse({ nickname: 'a!' }).success).toBe(false);
  });

  it('WithdrawRequest: 1자 이상', () => {
    expect(withdrawRequestSchema.safeParse({ password: '' }).success).toBe(false);
    expect(withdrawRequestSchema.safeParse({ password: 'x' }).success).toBe(true);
  });
});
