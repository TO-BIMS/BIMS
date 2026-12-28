import { checkEmailCode } from '@repo/db';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { auth } from './auth';

// 진짜 Better Auth 가입 흐름을 메모리 DB로 돌린다
const db = vi.hoisted(() => ({}) as Record<string, Record<string, unknown>[]>);
vi.mock('@repo/db', () => ({
  checkEmailCode: vi.fn(),
  connectDB: vi.fn(),
  getMongoClient: vi.fn(),
  getMongoDb: () => ({ collection: () => ({ findOne: async () => null }) }),
}));
vi.mock('@better-auth/mongo-adapter', () => ({ mongodbAdapter: () => memoryAdapter(db) }));
vi.mock('./sign-up-guard', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveSignUpConsents: vi.fn(),
}));

const signUp = () => {
  const body = {
    email: 'new@example.com',
    password: 'abcdefg1',
    name: '새회원',
    agreeTerms: true,
    agreePrivacy: true,
    agreeAge14: true,
    emailCode: '123456',
  };
  return auth.api.signUpEmail({ body, asResponse: true });
};

beforeEach(() => {
  Object.assign(db, { user: [], account: [], session: [], verification: [], rateLimit: [] });
});

describe('회원가입 이메일 인증 (02번)', () => {
  it('인증번호가 맞으면 emailVerified: true로 저장한다', async () => {
    vi.mocked(checkEmailCode).mockResolvedValue(null);
    expect((await signUp()).status).toBe(200);
    expect(db.user).toHaveLength(1);
    expect(db.user![0]).toMatchObject({ email: 'new@example.com', emailVerified: true });
    // 인증번호는 회원 정보에 남기지 않는다
    expect(db.user![0]).not.toHaveProperty('emailCode');
  });

  it('인증번호가 틀리면 회원이 생기지 않는다', async () => {
    vi.mocked(checkEmailCode).mockResolvedValue('인증번호가 올바르지 않습니다.');
    await expect(signUp()).rejects.toMatchObject({
      statusCode: 400,
      body: { code: 'VALIDATION_ERROR', fields: { emailCode: '인증번호가 올바르지 않습니다.' } },
    });
    expect(db.user).toEqual([]);
  });
});
