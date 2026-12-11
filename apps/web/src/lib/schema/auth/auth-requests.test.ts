import { signInRequestSchema } from './sign-in-request-schema';
import { signUpRequestSchema } from './sign-up-request-schema';

const signUp = {
  email: ' Member@Example.com ',
  password: 'abcd1234',
  name: '홍길동',
  agreeTerms: true,
  agreePrivacy: true,
  agreeAge14: true,
};

describe('02번 회원 요청', () => {
  it('SignUpRequest: 정상값 통과, 이메일은 소문자로', () => {
    expect(signUpRequestSchema.parse(signUp).email).toBe('member@example.com');
  });

  it('SignUpRequest: 동의 3개는 true만, passwordConfirm은 결과에 없다', () => {
    expect(signUpRequestSchema.safeParse({ ...signUp, agreeAge14: false }).success).toBe(false);
    expect(signUpRequestSchema.safeParse({ ...signUp, agreeTerms: undefined }).success).toBe(false);
    expect(
      signUpRequestSchema.parse({ ...signUp, passwordConfirm: 'abcd1234' }),
    ).not.toHaveProperty('passwordConfirm');
  });

  it('SignUpRequest: 비밀번호·닉네임 규칙을 그대로 쓴다', () => {
    expect(signUpRequestSchema.safeParse({ ...signUp, password: 'abcdefgh' }).success).toBe(false);
    expect(signUpRequestSchema.safeParse({ ...signUp, name: '홍' }).success).toBe(false);
  });

  it('SignInRequest: rememberMe는 boolean 필수', () => {
    expect(
      signInRequestSchema.safeParse({ email: 'a@example.com', password: 'x', rememberMe: false })
        .success,
    ).toBe(true);
    expect(signInRequestSchema.safeParse({ email: 'a@example.com', password: 'x' }).success).toBe(
      false,
    );
  });
});
