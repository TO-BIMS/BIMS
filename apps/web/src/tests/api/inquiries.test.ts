// @vitest-environment node
import { apiErrors } from '@repo/api';
import { checkEmailCode, Course, Inquiry } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/inquiries/route';
import { checkPublicFormRateLimit } from '@/lib/public-form/check-public-form-rate-limit';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/public-form/check-public-form-rate-limit', () => ({
  checkPublicFormRateLimit: vi.fn(),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  Course: { exists: vi.fn() },
  Inquiry: { create: vi.fn() },
  checkEmailCode: vi.fn(),
}));

const COURSE_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const valid = {
  name: '홍길동',
  email: 'hong@example.com',
  emailCode: '123456',
  type: 'COST',
  courseId: null,
  content: '지원금 문의드립니다.',
  agreeInquiry: true,
  realEmailConfirmed: true,
};
const submit = (body: unknown) =>
  POST(
    new Request('http://localhost/api/inquiries', { method: 'POST', body: JSON.stringify(body) }),
    { params: Promise.resolve({}) },
  );
const read = async (response: Response) =>
  (await response.json()) as {
    data?: unknown;
    error?: { code: string; fields?: Record<string, string>; retryAfterSec?: number };
  };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkPublicFormRateLimit).mockResolvedValue(undefined);
  vi.mocked(checkEmailCode).mockResolvedValue(null);
});

describe('POST /api/inquiries', () => {
  it('비로그인 접수 201. 동의를 남기고 statusHistory에는 넣지 않는다', async () => {
    const response = await submit(valid);

    expect(response.status).toBe(201);
    expect((await read(response)).data).toEqual({ ok: true });
    const saved = vi.mocked(Inquiry.create).mock.calls[0]?.[0] as unknown as Record<
      string,
      unknown
    >;
    expect(saved).toMatchObject({ type: 'COST', consent: { kind: 'INQUIRY' } });
    expect(saved).not.toHaveProperty('statusHistory');
  });

  it.each([
    ['agreeInquiry', { agreeInquiry: false }],
    ['realEmailConfirmed', { realEmailConfirmed: undefined }],
  ])('%s가 없으면 400', async (field, change) => {
    const response = await submit({ ...valid, ...change });

    expect(response.status).toBe(400);
    expect((await read(response)).error?.fields).toHaveProperty(field);
    expect(Inquiry.create).not.toHaveBeenCalled();
  });

  it('없는 과정이면 400 fields.courseId, 있는 과정(비공개 포함)은 통과', async () => {
    vi.mocked(Course.exists).mockResolvedValueOnce(null);
    const missing = await submit({ ...valid, courseId: COURSE_ID });
    expect(missing.status).toBe(400);
    expect((await read(missing)).error?.fields?.courseId).toBe('존재하지 않는 과정입니다.');
    expect(checkEmailCode).not.toHaveBeenCalled();

    vi.mocked(Course.exists).mockResolvedValueOnce({ _id: COURSE_ID } as never);
    expect((await submit({ ...valid, courseId: COURSE_ID })).status).toBe(201);
  });

  it('인증번호가 틀리면 400 fields.emailCode, 저장하지 않는다', async () => {
    vi.mocked(checkEmailCode).mockResolvedValue('인증번호를 다시 받아 주세요.');
    const response = await submit(valid);
    expect(response.status).toBe(400);
    expect((await read(response)).error?.fields).toEqual({
      emailCode: '인증번호를 다시 받아 주세요.',
    });
    expect(checkEmailCode).toHaveBeenCalledWith('INQUIRY', 'hong@example.com', '123456');
    expect(Inquiry.create).not.toHaveBeenCalled();
  });

  it('honeypot이 채워지면 다른 필드가 틀려도 성공처럼 응답하고 저장하지 않는다', async () => {
    const response = await submit({ website: 'bot', content: '' });

    expect(response.status).toBe(201);
    expect(Inquiry.create).not.toHaveBeenCalled();
  });

  it('횟수를 넘으면 429와 retryAfterSec', async () => {
    vi.mocked(checkPublicFormRateLimit).mockRejectedValue(apiErrors.rateLimited(300));
    const response = await submit(valid);

    expect(response.status).toBe(429);
    expect((await read(response)).error?.retryAfterSec).toBe(300);
    expect(checkPublicFormRateLimit).toHaveBeenCalledWith(expect.any(Headers), 'INQUIRY');
  });
});
