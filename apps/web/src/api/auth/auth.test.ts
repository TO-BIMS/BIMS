import { ApiError } from '@/api/core';

import { signIn, signUp } from './auth';

const mocks = vi.hoisted(() => ({ signInEmail: vi.fn(), signUpEmail: vi.fn() }));

vi.mock('@repo/auth/client', () => ({
  authClient: {
    signIn: { email: mocks.signInEmail },
    signUp: { email: mocks.signUpEmail },
  },
}));

const request = { email: 'a@example.com', password: 'abcd1234', rememberMe: false };

describe('auth 요청 함수', () => {
  it('성공하면 그대로 끝난다', async () => {
    mocks.signInEmail.mockResolvedValue({ data: {}, error: null });
    await expect(signIn(request)).resolves.toBeUndefined();
    expect(mocks.signInEmail).toHaveBeenCalledWith(request);
  });

  it('Better Auth 오류는 code·fields를 살린 ApiError로 바꾼다', async () => {
    mocks.signUpEmail.mockResolvedValue({
      data: null,
      error: { status: 400, code: 'VALIDATION_ERROR', message: 'x', fields: { name: '닉네임' } },
    });
    const error = await signUp({
      email: 'a@example.com',
      emailCode: '123456',
      password: 'abcd1234',
      name: '홍길동',
      agreeTerms: true,
      agreePrivacy: true,
      agreeAge14: true,
    }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
      fields: { name: '닉네임' },
    });
  });

  it('code가 없는 429는 RATE_LIMITED', async () => {
    mocks.signInEmail.mockResolvedValue({
      data: null,
      error: { status: 429, message: 'Too many' },
    });
    await expect(signIn(request)).rejects.toMatchObject({ status: 429, code: 'RATE_LIMITED' });
  });
});
