// @vitest-environment node
import { apiErrors } from '@repo/api';
import { dataResponse, errorResponseSchema, uploadResponseSchema } from '@repo/db/schemas';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as postApplication } from '@/app/api/uploads/application/route';
import { POST as postMember } from '@/app/api/uploads/member/route';
import { requireActiveMember } from '@/lib/auth';
import { checkPublicFormRateLimit } from '@/lib/public-form';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireActiveMember: vi.fn() }));
vi.mock('@/lib/public-form', () => ({ checkPublicFormRateLimit: vi.fn() }));
vi.mock('@/lib/storage', async () => {
  const actual = await vi.importActual<typeof import('@repo/storage')>('@repo/storage');
  return {
    validateUploadRequest: actual.validateUploadRequest,
    createUpload: vi.fn(async ({ purpose }: { purpose: string }) => ({
      uploadUrl: 'https://r2.example/put',
      key: 'temp/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png',
      publicUrl: purpose === 'PORTFOLIO' ? null : 'https://cdn-dev.bims.kr/temp/x.png',
    })),
  };
});

const MB = 1024 * 1024;
const post = (body: unknown) =>
  new Request('http://localhost/api/uploads', { method: 'POST', body: JSON.stringify(body) });
const ctx = { params: Promise.resolve({}) };
const image = { purpose: 'BOARD', fileName: 'a.png', mime: 'image/png', size: 1000 };
const portfolio = { purpose: 'PORTFOLIO', fileName: 'cv.pdf', mime: 'application/pdf', size: MB };

beforeEach(() => {
  vi.mocked(requireActiveMember).mockReset();
  vi.mocked(checkPublicFormRateLimit).mockReset();
});

describe('POST /api/uploads/member', () => {
  it('회원용 발급은 비로그인이면 401', async () => {
    vi.mocked(requireActiveMember).mockRejectedValue(apiErrors.unauthenticated());
    const response = await postMember(post(image), ctx);
    expect(response.status).toBe(401);
    expect(errorResponseSchema.parse(await response.json()).error.code).toBe('UNAUTHENTICATED');
  });

  it('밴 회원은 403 BANNED', async () => {
    vi.mocked(requireActiveMember).mockRejectedValue(apiErrors.banned());
    expect((await postMember(post(image), ctx)).status).toBe(403);
  });

  it('활성 회원은 UploadResponse', async () => {
    const response = await postMember(post(image), ctx);
    expect(response.status).toBe(200);
    const body = dataResponse(uploadResponseSchema).parse(await response.json());
    expect(body.data.key).toMatch(/^temp\//);
  });

  it('엔드포인트와 맞지 않는 purpose는 400 fields.purpose', async () => {
    const response = await postMember(post(portfolio), ctx);
    expect(response.status).toBe(400);
    expect((await response.json()).error).toEqual({
      code: 'VALIDATION_ERROR',
      message: '입력값을 확인해 주세요.',
      fields: { purpose: '이 화면에서 올릴 수 없는 파일 종류입니다.' },
    });
  });

  it('6MB 이미지는 400 fields.size', async () => {
    const response = await postMember(post({ ...image, size: 6 * MB }), ctx);
    expect((await response.json()).error.fields).toEqual({
      size: '5MB 이하 이미지만 올릴 수 있습니다',
    });
  });
});

describe('POST /api/uploads/application', () => {
  it('비로그인으로 신청용 발급 가능, publicUrl null', async () => {
    const response = await postApplication(post(portfolio), ctx);
    expect(response.status).toBe(200);
    expect((await response.json()).data.publicUrl).toBeNull();
    expect(checkPublicFormRateLimit).toHaveBeenCalledWith(
      expect.any(Headers),
      'APPLICATION_UPLOAD',
    );
  });

  it('11MB 파일, exe 파일은 발급 단계에서 400', async () => {
    const tooBig = await postApplication(post({ ...portfolio, size: 11 * MB }), ctx);
    expect(tooBig.status).toBe(400);
    expect((await tooBig.json()).error.fields).toHaveProperty('size');

    const exe = await postApplication(
      post({ ...portfolio, fileName: 'a.exe', mime: 'application/x-msdownload' }),
      ctx,
    );
    expect(exe.status).toBe(400);
    expect((await exe.json()).error.fields).toHaveProperty('mime');
  });

  it('횟수를 넘으면 429 RATE_LIMITED', async () => {
    vi.mocked(checkPublicFormRateLimit).mockRejectedValue(apiErrors.rateLimited(300));
    const response = await postApplication(post(portfolio), ctx);
    expect(response.status).toBe(429);
    expect((await response.json()).error.retryAfterSec).toBe(300);
  });
});
