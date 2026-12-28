import { beforeEach, describe, expect, it, vi } from 'vitest';

import { notify } from './notify';

// 진짜 세는 함수를 메모리 카운터로 돌린다
const today = vi.hoisted(() => ({ count: 0 }));
const send = vi.fn(async () => ({ data: { id: 'email_1' }, error: null }));
vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock('@sentry/nextjs', () => ({ captureMessage: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  EmailDailyCount: {
    findOneAndUpdate: async () => {
      today.count += 1;
      return { count: today.count };
    },
    updateOne: async ({ count }: { count?: { $lt: number } }) => {
      if (!count || today.count >= count.$lt) return { modifiedCount: 0 };
      today.count += 1;
      return { modifiedCount: 1 };
    },
  },
}));

const to = 'a@example.com';
const sendCode = () => notify.emailCode({ to, code: '123456' });
const sendAccepted = () =>
  notify.accepted({
    to,
    name: '홍길동',
    cohort: { courseCode: 'FE', number: 16 },
    inviteUrl: 'https://bims.kr/invite/abc123',
    expiresAt: new Date('2027-01-06T14:00:00Z'),
  });

beforeEach(() => {
  vi.stubEnv('RESEND_API_KEY', 're_test');
  send.mockClear();
});

describe('하루 발송 한도 (13번)', () => {
  it('인증번호는 70통째까지 보낸다', async () => {
    today.count = 69;
    expect(await sendCode()).toBe('SENT');
    expect(await sendCode()).toBe('SKIPPED_DAILY_LIMIT');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('70통을 보냈으면 인증번호는 막히고 발송 수도 그대로다. 합격 메일은 보낸다', async () => {
    today.count = 70;
    expect(await sendCode()).toBe('SKIPPED_DAILY_LIMIT');
    expect(today.count).toBe(70);
    expect(await sendAccepted()).toBe('SENT');
  });

  it('90통을 보냈으면 합격 메일도 막힌다', async () => {
    today.count = 89;
    expect(await sendAccepted()).toBe('SENT');
    expect(await sendAccepted()).toBe('SKIPPED_DAILY_LIMIT');
  });
});
