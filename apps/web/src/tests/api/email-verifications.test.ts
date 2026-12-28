// @vitest-environment node
import { ApiError, apiErrors } from '@repo/api';
import { countRateLimit, saveEmailCode } from '@repo/db';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/email-verifications/route';
import { requireActiveMember } from '@/lib/auth';
import { notify } from '@/lib/email';
import { findInviteEmail } from '@/lib/server/invites';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureMessage: vi.fn(), captureException: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireActiveMember: vi.fn() }));
vi.mock('@/lib/server/invites', () => ({ findInviteEmail: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  countRateLimit: vi.fn(),
  saveEmailCode: vi.fn(),
}));

const EMAIL = 'hong@example.com';
const LINK = { purpose: 'LINK', inviteCode: 'invite-code' };
const request = (body: unknown) =>
  POST(
    new Request('http://localhost/api/email-verifications', {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.7' },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({}) },
  );
const errorOf = async (response: Response) =>
  ((await response.json()) as { error: { code: string; message: string } }).error;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('RESEND_API_KEY', '');
  vi.stubEnv('VERCEL_ENV', 'preview');
  vi.mocked(countRateLimit).mockResolvedValue({ count: 1, windowStart: new Date() } as never);
  vi.mocked(requireActiveMember).mockResolvedValue({ user: { id: 'me' } } as never);
  vi.mocked(findInviteEmail).mockResolvedValue(EMAIL);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('POST /api/email-verifications', () => {
  it.each(['APPLICATION', 'INQUIRY', 'SIGN_UP'])(
    '%s: 비로그인도 받는다. 메일 키가 없는 Preview는 000000을 저장한다',
    async (purpose) => {
      const response = await request({ purpose, email: ' Hong@Example.com ' });
      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({ data: { ok: true } });
      expect(saveEmailCode).toHaveBeenCalledExactlyOnceWith(purpose, EMAIL, '000000');
      expect(requireActiveMember).not.toHaveBeenCalled();
    },
  );

  it('운영에서 메일 키가 없으면 000000을 쓰지 않고 502', async () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    const response = await request({ purpose: 'INQUIRY', email: EMAIL });
    expect(response.status).toBe(502);
    expect((await errorOf(response)).code).toBe('EMAIL_FAILED');
    expect(saveEmailCode).not.toHaveBeenCalled();
  });

  it('메일이 나가면 메일에 넣은 번호를 저장하고 응답에는 넣지 않는다', async () => {
    const emailCode = vi.spyOn(notify, 'emailCode').mockResolvedValue('SENT');
    const response = await request({ purpose: 'INQUIRY', email: EMAIL });
    const { to, code } = emailCode.mock.calls[0]![0];
    expect(to).toBe(EMAIL);
    expect(code).toMatch(/^\d{6}$/);
    expect(saveEmailCode).toHaveBeenCalledWith('INQUIRY', EMAIL, code);
    expect(await response.text()).not.toContain(code);
  });

  it('오늘 한도에 닿으면 429 EMAIL_DAILY_LIMIT, 번호를 저장하지 않는다', async () => {
    vi.spyOn(notify, 'emailCode').mockResolvedValue('SKIPPED_DAILY_LIMIT');
    const response = await request({ purpose: 'INQUIRY', email: EMAIL });
    expect(response.status).toBe(429);
    expect((await errorOf(response)).code).toBe('EMAIL_DAILY_LIMIT');
    expect(saveEmailCode).not.toHaveBeenCalled();
  });

  it.each(['EMAIL_CODE_INQUIRY:203.0.113.7', `EMAIL_CODE:${EMAIL}`])(
    '%s가 10분 5회를 넘으면 429이고 메일을 보내지 않는다',
    async (blocked) => {
      const emailCode = vi.spyOn(notify, 'emailCode');
      vi.mocked(countRateLimit).mockImplementation(
        async (key) => ({ count: key === blocked ? 6 : 5, windowStart: new Date() }) as never,
      );
      const response = await request({ purpose: 'INQUIRY', email: EMAIL });
      expect(response.status).toBe(429);
      expect((await errorOf(response)).code).toBe('RATE_LIMITED');
      expect(emailCode).not.toHaveBeenCalled();
    },
  );

  it('LINK: 신청 이메일로 보내고, 응답에 그 이메일이 없다. 요청에 넣은 이메일은 쓰지 않는다', async () => {
    const response = await request({ ...LINK, email: 'attacker@example.com' });
    expect(response.status).toBe(201);
    expect(findInviteEmail).toHaveBeenCalledWith('invite-code', 'me');
    expect(saveEmailCode).toHaveBeenCalledWith('LINK', EMAIL, '000000');
    expect(await response.text()).not.toContain(EMAIL);
  });

  it('LINK: 비로그인은 401, 쓸 수 없는 초대 코드는 그 오류', async () => {
    vi.mocked(requireActiveMember).mockRejectedValueOnce(apiErrors.unauthenticated());
    expect((await request(LINK)).status).toBe(401);
    vi.mocked(findInviteEmail).mockRejectedValue(
      new ApiError(410, 'INVITE_EXPIRED', '만료된 초대 링크입니다.'),
    );
    expect((await errorOf(await request(LINK))).code).toBe('INVITE_EXPIRED');
    expect(saveEmailCode).not.toHaveBeenCalled();
  });

  it.each([{ purpose: 'INQUIRY', email: 'x' }, { purpose: 'LINK' }, { purpose: 'OTHER' }])(
    '잘못된 요청 %o는 400',
    async (body) => {
      expect((await request(body)).status).toBe(400);
    },
  );
});
