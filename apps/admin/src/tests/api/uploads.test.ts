// @vitest-environment node
import { apiErrors } from '@repo/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/uploads/admin/route';
import { requireAdmin } from '@/lib/auth';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/storage', async () => {
  const actual = await vi.importActual<typeof import('@repo/storage')>('@repo/storage');
  return {
    validateUploadRequest: actual.validateUploadRequest,
    createUpload: vi.fn(async () => ({
      uploadUrl: 'https://r2.example/put',
      key: 'temp/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png',
      publicUrl: 'https://cdn-dev.bims.kr/temp/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png',
    })),
  };
});

const post = (body: unknown) =>
  new Request('http://localhost/api/uploads/admin', { method: 'POST', body: JSON.stringify(body) });
const ctx = { params: Promise.resolve({}) };
const banner = { purpose: 'BANNER', fileName: 'b.webp', mime: 'image/webp', size: 1000 };

beforeEach(() => vi.mocked(requireAdmin).mockReset());

describe('POST /api/uploads/admin', () => {
  it('admin+만 허용한다', async () => {
    await POST(post(banner), ctx);
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers), ['super_admin', 'admin']);
  });

  it('manager는 403 FORBIDDEN, 비로그인은 401', async () => {
    vi.mocked(requireAdmin).mockRejectedValueOnce(apiErrors.forbidden());
    expect((await POST(post(banner), ctx)).status).toBe(403);
    vi.mocked(requireAdmin).mockRejectedValueOnce(apiErrors.unauthenticated());
    expect((await POST(post(banner), ctx)).status).toBe(401);
  });

  it('배너 이미지 발급 200', async () => {
    const response = await POST(post(banner), ctx);
    expect(response.status).toBe(200);
    expect((await response.json()).data.key).toMatch(/^temp\//);
  });

  it('회원 purpose·gif는 400', async () => {
    const board = await POST(post({ ...banner, purpose: 'BOARD' }), ctx);
    expect((await board.json()).error.fields).toEqual({
      purpose: '이 화면에서 올릴 수 없는 파일 종류입니다.',
    });
    const gif = await POST(post({ ...banner, fileName: 'a.gif', mime: 'image/gif' }), ctx);
    expect((await gif.json()).error.fields).toEqual({
      mime: 'jpg, png, webp 이미지만 올릴 수 있습니다',
    });
  });
});
