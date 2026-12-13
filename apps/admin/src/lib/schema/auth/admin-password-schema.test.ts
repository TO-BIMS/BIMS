import { adminPasswordSchema } from './admin-password-schema';

describe('adminPasswordSchema', () => {
  it.each(['Abcdefgh1!', 'BIMS-admin-2026'])('%s는 통과한다', (value) => {
    expect(adminPasswordSchema.safeParse(value).success).toBe(true);
  });

  it.each([
    ['9자', 'Abcdefg1!'],
    ['대문자 없음', 'abcdefgh1!'],
    ['숫자 없음', 'Abcdefghi!'],
    ['특수문자 없음', 'Abcdefghi1'],
  ])('%s(%s)는 거부한다', (_reason, value) => {
    expect(adminPasswordSchema.safeParse(value).success).toBe(false);
  });
});
