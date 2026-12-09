import { memberPasswordSchema, nicknameSchema } from './auth';

describe('memberPasswordSchema', () => {
  it.each(['abcdefg1', 'Password123', 'a1b2c3d4'])('%s는 통과한다', (value) => {
    expect(memberPasswordSchema.safeParse(value).success).toBe(true);
  });

  it.each(['abcdefgh', '12345678', 'abc1', ''])('%s는 거부한다', (value) => {
    expect(memberPasswordSchema.safeParse(value).success).toBe(false);
  });
});

describe('nicknameSchema', () => {
  it.each(['홍길', 'tocamp12', '가나다라마바사아자차카타'])('%s는 통과한다', (value) => {
    expect(nicknameSchema.safeParse(value).success).toBe(true);
  });

  it('앞뒤 공백을 제거한 값을 돌려준다', () => {
    expect(nicknameSchema.parse('  홍길동  ')).toBe('홍길동');
  });

  it.each(['가', '가나다라마바사아자차카타파', '홍 길동', 'nick!', '   가   '])(
    '%s는 거부한다',
    (value) => {
      expect(nicknameSchema.safeParse(value).success).toBe(false);
    },
  );
});
