import { APIError } from 'better-auth/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checkSignUpRequest, saveSignUpConsents } from './sign-up-guard';

const findOne = vi.fn();
const updateOne = vi.fn();

vi.mock('@repo/db', () => ({
  getMongoDb: () => ({ collection: () => ({ findOne, updateOne }) }),
}));

const validBody = {
  email: 'New@Example.com',
  password: 'abcdefg1',
  name: ' 새회원 ',
  agreeTerms: true,
  agreePrivacy: true,
  agreeAge14: true,
};

const catchError = async (body: unknown) => {
  try {
    await checkSignUpRequest(body);
  } catch (error) {
    return error as APIError;
  }
  throw new Error('에러가 나지 않았다');
};

describe('checkSignUpRequest', () => {
  beforeEach(() => {
    findOne.mockReset().mockResolvedValue(null);
  });

  it('통과하면 소문자 이메일·공백 뺀 닉네임을 돌려준다', async () => {
    const data = await checkSignUpRequest(validBody);
    expect(data.email).toBe('new@example.com');
    expect(data.name).toBe('새회원');
  });

  it('필수 동의가 없으면 400 VALIDATION_ERROR + fields', async () => {
    const error = await catchError({ ...validBody, agreeAge14: undefined });
    expect(error.statusCode).toBe(400);
    expect(error.body).toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: { agreeAge14: expect.any(String) },
    });
  });

  it.each(['abcdefgh', '12345678', 'abc1'])('비밀번호 %s는 400', async (password) => {
    const error = await catchError({ ...validBody, password });
    expect(error.body).toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: { password: expect.any(String) },
    });
  });

  it('닉네임 중복은 대소문자 무시 collation으로 조회해 409 NICKNAME_TAKEN', async () => {
    findOne.mockResolvedValue({ _id: 'x' });
    const error = await catchError({ ...validBody, name: 'abc' });
    expect(error.statusCode).toBe(409);
    expect(error.body).toMatchObject({
      code: 'NICKNAME_TAKEN',
      message: '이미 사용 중인 닉네임입니다.',
    });
    expect(findOne.mock.calls[0]?.[0]).toEqual({ name: 'abc' });
    expect(findOne.mock.calls[0]?.[1]).toMatchObject({ collation: { locale: 'en', strength: 2 } });
  });
});

describe('saveSignUpConsents', () => {
  it('TERMS·PRIVACY·AGE_14를 LEGAL_VERSIONS 버전과 서버 시각으로 저장한다', async () => {
    const now = new Date('2026-12-13T00:00:00Z');
    await saveSignUpConsents('6650a1b2c3d4e5f6a7b8c9d0', now);
    expect(updateOne.mock.calls[0]?.[1]).toEqual({
      $set: {
        consents: [
          { kind: 'TERMS', version: '1.0', agreedAt: now },
          { kind: 'PRIVACY', version: '1.0', agreedAt: now },
          { kind: 'AGE_14', version: '1.0', agreedAt: now },
        ],
      },
    });
  });
});
