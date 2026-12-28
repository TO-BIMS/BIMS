import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { checkEmailCode, saveEmailCode } from './email-code';

type Doc = { _id: string; key: string; codeHash: string; attempts: number; expiresAt: Date };

// 이 파일의 코드가 쓰는 조건만 알아듣는 메모리 컬렉션
const store = vi.hoisted(() => new Map<string, Doc>());
vi.mock('../../models/email-verifications', () => ({
  EmailVerification: {
    updateOne: async ({ key }: Doc, { $set }: { $set: Partial<Doc> }) => {
      store.set(key, { ...store.get(key), _id: key, key, ...$set } as Doc);
    },
    findOneAndUpdate: (filter: {
      key: string;
      expiresAt: { $gt: Date };
      attempts: { $lt: number };
    }) => ({
      lean: async () => {
        const doc = store.get(filter.key);
        if (!doc || doc.expiresAt <= filter.expiresAt.$gt) return null;
        if (doc.attempts >= filter.attempts.$lt) return null;
        doc.attempts += 1;
        return doc;
      },
    }),
    deleteOne: async ({ _id, codeHash }: Doc) => {
      const isMatch = store.get(_id)?.codeHash === codeHash;
      if (isMatch) store.delete(_id);
      return { deletedCount: isMatch ? 1 : 0 };
    },
  },
}));

const EMAIL = 'hong@example.com';
const WRONG = '인증번호가 올바르지 않습니다.';
const EXPIRED = '인증번호를 다시 받아 주세요.';
const check = (code?: string) => checkEmailCode('INQUIRY', EMAIL, code);

beforeEach(async () => {
  store.clear();
  vi.stubEnv('BETTER_AUTH_SECRET', 'test-secret');
  vi.useFakeTimers({ now: new Date('2026-12-28T00:00:00.000Z') });
  await saveEmailCode('INQUIRY', EMAIL, '123456');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('이메일 인증번호 확인 (13번)', () => {
  it('맞는 번호는 한 번만 통과한다', async () => {
    expect(await check('123456')).toBeNull();
    expect(await check('123456')).toBe(EXPIRED);
  });

  it('같은 번호를 동시에 보내도 하나만 통과한다', async () => {
    const results = await Promise.all([check('123456'), check('123456')]);
    expect(results.filter((message) => message === null)).toHaveLength(1);
  });

  it('5번 틀리면 맞는 번호도 막힌다', async () => {
    for (let count = 1; count <= 5; count += 1) expect(await check('999999')).toBe(WRONG);
    expect(await check('123456')).toBe(EXPIRED);
  });

  it('4번 틀린 뒤 맞으면 통과한다', async () => {
    for (let count = 1; count <= 4; count += 1) await check('999999');
    expect(await check('123456')).toBeNull();
  });

  it('10분이 지나면 막힌다', async () => {
    vi.advanceTimersByTime(10 * 60 * 1000 - 1);
    expect(await check('999999')).toBe(WRONG);
    vi.advanceTimersByTime(1);
    expect(await check('123456')).toBe(EXPIRED);
  });

  it('다시 받으면 새 번호만 통하고 시도 수가 0으로 돌아간다', async () => {
    for (let count = 1; count <= 5; count += 1) await check('999999');
    await saveEmailCode('INQUIRY', EMAIL, '654321');
    expect(await check('123456')).toBe(WRONG);
    expect(await check('654321')).toBeNull();
  });

  it('용도나 이메일이 다르면 쓸 수 없다', async () => {
    expect(await checkEmailCode('APPLICATION', EMAIL, '123456')).toBe(EXPIRED);
    expect(await checkEmailCode('INQUIRY', 'other@example.com', '123456')).toBe(EXPIRED);
  });

  it('번호가 없으면 시도로 세지 않고, 원래 번호는 저장하지 않는다', async () => {
    expect(await check()).toBe('인증번호 6자리를 입력해 주세요.');
    const [doc] = store.values();
    expect(doc?.attempts).toBe(0);
    expect(JSON.stringify(doc)).not.toContain('123456');
  });
});
