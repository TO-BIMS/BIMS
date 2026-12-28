import { loginFormSchema, signUpFormSchema } from './auth-form-schemas';

const signUp = {
  email: 'member@example.com',
  emailCode: '123456',
  password: 'abcd1234',
  passwordConfirm: 'abcd1234',
  name: '홍길동',
  agreeTerms: true,
  agreePrivacy: true,
  agreeAge14: true,
};

const messagesOf = (input: unknown) => {
  const result = signUpFormSchema.safeParse(input);
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message]));
};

describe('loginFormSchema (WEB-11)', () => {
  it('비밀번호를 비우면 "비밀번호를 입력해 주세요."', () => {
    const result = loginFormSchema.safeParse({
      email: 'a@example.com',
      password: '',
      rememberMe: false,
    });
    expect(result.error?.issues[0]?.message).toBe('비밀번호를 입력해 주세요.');
  });

  it('이메일은 소문자로 바꾸고 rememberMe는 그대로 보낸다', () => {
    expect(
      loginFormSchema.parse({ email: ' A@Example.com ', password: 'x', rememberMe: true }),
    ).toEqual({ email: 'a@example.com', password: 'x', rememberMe: true });
  });
});

describe('signUpFormSchema (WEB-12)', () => {
  it('정상값은 통과한다', () => {
    expect(signUpFormSchema.safeParse(signUp).success).toBe(true);
  });

  it('비밀번호 확인이 다르면 passwordConfirm에 "비밀번호가 일치하지 않습니다."', () => {
    expect(messagesOf({ ...signUp, passwordConfirm: 'abcd12345' })).toEqual({
      passwordConfirm: '비밀번호가 일치하지 않습니다.',
    });
  });

  it('다른 칸에 오류가 있어도 불일치를 같이 알린다', () => {
    expect(messagesOf({ ...signUp, name: '홍', passwordConfirm: 'x' })).toMatchObject({
      name: '닉네임은 2~12자로 입력해 주세요.',
      passwordConfirm: '비밀번호가 일치하지 않습니다.',
    });
  });

  it('동의를 체크하지 않으면 "필수 약관에 동의해 주세요."', () => {
    expect(messagesOf({ ...signUp, agreeAge14: false })).toEqual({
      agreeAge14: '필수 약관에 동의해 주세요.',
    });
  });
});
