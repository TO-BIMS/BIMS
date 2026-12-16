// @vitest-environment node
import { apiErrors } from '@repo/api';
import { BoardPost, BoardReport, connectDB, getMemberBadges, getMongoDb } from '@repo/db';
import { errorResponseSchema } from '@repo/db/schemas';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, GET, PATCH } from '@/app/api/me/route';
import { requireMember } from '@/lib/auth';
import { meSchema } from '@/lib/schema/me';
import { commitUpload, removeObjects } from '@/lib/storage';

const ME = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const verify = vi.fn();
const users = { findOne: vi.fn(), updateOne: vi.fn() };
const accounts = { findOne: vi.fn(), updateMany: vi.fn() };
const sessions = { deleteMany: vi.fn() };
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('tx'));

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({
  requireMember: vi.fn(),
  auth: { $context: Promise.resolve({ password: { verify: (input: unknown) => verify(input) } }) },
}));
vi.mock('@/lib/storage', () => ({
  commitUpload: vi.fn(async (key: string) => key.replace('temp/', 'profile/')),
  removeObjects: vi.fn(),
  publicUrl: (key: string) => `https://cdn-dev.bims.kr/${key}`,
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  getMemberBadges: vi.fn(),
  memberUsers: () => users,
  toObjectId: (id: string) => id,
  getMongoDb: vi.fn(),
  BoardPost: { find: vi.fn(), updateMany: vi.fn() },
  BoardComment: { updateMany: vi.fn() },
  BoardReport: { updateMany: vi.fn() },
  Student: { updateMany: vi.fn() },
}));

const user = (overrides: Record<string, unknown> = {}) => ({
  _id: ME,
  email: 'me@example.com',
  name: '나',
  image: 'profile/old.png',
  status: 'ACTIVE',
  isDemo: false,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  // 응답에 나가면 안 되는 값
  phone: '01012345678',
  gender: 'MALE',
  ...overrides,
});

const ctx = { params: Promise.resolve({}) };
const req = (method: string, body?: unknown) =>
  new Request('http://localhost/api/me', {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const errorOf = async (response: Response) =>
  errorResponseSchema.parse(await response.json()).error;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireMember).mockResolvedValue({ user: { id: ME } } as never);
  vi.mocked(getMemberBadges).mockResolvedValue(new Map([[ME, ['FE 16기']]]));
  vi.mocked(getMongoDb).mockReturnValue({
    collection: (name: string) => (name === 'account' ? accounts : sessions),
  } as never);
  vi.mocked(connectDB).mockResolvedValue({ connection: { transaction } } as never);
  vi.mocked(BoardPost.find).mockReturnValue({
    lean: async () => [{ imageKeys: ['board/a.png'] }, { imageKeys: ['board/b.png'] }],
  } as never);
  users.findOne.mockResolvedValue(user());
  accounts.findOne.mockResolvedValue({ password: 'hash' });
  verify.mockResolvedValue(true);
});

describe('GET /api/me', () => {
  it('응답에 전화번호·성별이 없다', async () => {
    const body = (await (await GET(req('GET'), ctx)).json()) as { data: Record<string, unknown> };
    expect(body.data).not.toHaveProperty('phone');
    expect(body.data).not.toHaveProperty('gender');
    expect(meSchema.parse(body.data)).toMatchObject({
      nickname: '나',
      image: 'https://cdn-dev.bims.kr/profile/old.png',
      badges: ['FE 16기'],
      status: 'ACTIVE',
      ban: null,
    });
  });

  it('밴 중이면 BANNED와 만료일, 만료가 지났으면 ACTIVE', async () => {
    const expiresAt = new Date(Date.now() + 86_400_000);
    users.findOne.mockResolvedValue(user({ status: 'BANNED', ban: { reason: 'x', expiresAt } }));
    let body = (await (await GET(req('GET'), ctx)).json()) as { data: Record<string, unknown> };
    expect(body.data).toMatchObject({
      status: 'BANNED',
      ban: { expiresAt: expiresAt.toISOString() },
    });

    users.findOne.mockResolvedValue(
      user({ status: 'BANNED', ban: { reason: 'x', expiresAt: new Date('2020-01-01') } }),
    );
    body = (await (await GET(req('GET'), ctx)).json()) as { data: Record<string, unknown> };
    expect(body.data).toMatchObject({ status: 'ACTIVE', ban: null });
  });

  it('비로그인은 401', async () => {
    vi.mocked(requireMember).mockRejectedValue(apiErrors.unauthenticated());
    expect((await GET(req('GET'), ctx)).status).toBe(401);
  });
});

describe('PATCH /api/me', () => {
  it('닉네임 중복은 409 NICKNAME_TAKEN', async () => {
    users.findOne.mockResolvedValueOnce(user()).mockResolvedValueOnce({ _id: 'other' });
    const response = await PATCH(req('PATCH', { nickname: '남의닉' }), ctx);
    expect(response.status).toBe(409);
    expect(await errorOf(response)).toMatchObject({
      code: 'NICKNAME_TAKEN',
      message: '이미 사용 중인 닉네임입니다.',
    });
  });

  it('프로필 이미지를 바꾸면 이전 파일을 지운다', async () => {
    const response = await PATCH(req('PATCH', { image: 'temp/new.png' }), ctx);
    expect(response.status).toBe(200);
    expect(commitUpload).toHaveBeenCalledWith('temp/new.png', 'PROFILE');
    expect(users.updateOne.mock.calls[0]?.[1]).toMatchObject({
      $set: { image: 'profile/new.png' },
    });
    expect(removeObjects).toHaveBeenCalledWith(['profile/old.png']);
  });
});

describe('DELETE /api/me (탈퇴)', () => {
  it('비밀번호를 틀리면 400 INVALID_PASSWORD, 탈퇴되지 않는다', async () => {
    verify.mockResolvedValue(false);
    const response = await DELETE(req('DELETE', { password: 'wrong' }), ctx);
    expect(response.status).toBe(400);
    expect(await errorOf(response)).toMatchObject({
      code: 'INVALID_PASSWORD',
      message: '비밀번호가 올바르지 않습니다.',
    });
    expect(transaction).not.toHaveBeenCalled();
  });

  it('isDemo 회원은 403 DEMO_ACCOUNT_LOCKED (비밀번호 확인보다 먼저)', async () => {
    users.findOne.mockResolvedValue(user({ isDemo: true }));
    verify.mockResolvedValue(false);
    const response = await DELETE(req('DELETE', { password: 'x' }), ctx);
    expect((await errorOf(response)).code).toBe('DEMO_ACCOUNT_LOCKED');
    expect(transaction).not.toHaveBeenCalled();
  });

  it('탈퇴하면 같은 이메일·닉네임을 비우고 세션·비밀번호를 지우며, 이미지는 R2에서 지운다', async () => {
    const response = await DELETE(req('DELETE', { password: 'right' }), ctx);
    expect(response.status).toBe(200);
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(users.updateOne.mock.calls[0]?.[1]).toMatchObject({
      $set: {
        withdrawnAt: expect.any(Date),
        email: `withdrawn+${ME}@deleted.local`,
        name: `withdrawn-${ME}`,
        image: null,
      },
    });
    expect(sessions.deleteMany).toHaveBeenCalledWith({ userId: ME }, { session: 'tx' });
    expect(accounts.updateMany).toHaveBeenCalledWith(
      { userId: ME },
      { $unset: { password: 1 } },
      { session: 'tx' },
    );
    expect(removeObjects).toHaveBeenCalledWith(['board/a.png', 'board/b.png', 'profile/old.png']);
    // 회원이 한 신고는 남기고 신고자만 null (10번 "신고")
    expect(BoardReport.updateMany).toHaveBeenCalledWith(
      { reporterId: ME },
      { $set: { reporterId: null } },
      { session: 'tx', timestamps: false },
    );
  });
});

describe('DELETE /api/me 밴 기록', () => {
  it('밴 중인 회원이 탈퇴하면 ban을 지우고 status는 ACTIVE다 (10번 탈퇴 4단계)', async () => {
    users.findOne.mockResolvedValue(
      user({ status: 'BANNED', ban: { reason: 'x', bannedBy: 'admin', bannedAt: new Date() } }),
    );
    const response = await DELETE(req('DELETE', { password: 'right' }), ctx);
    expect(response.status).toBe(200);
    expect(users.updateOne.mock.calls[0]?.[1]).toMatchObject({
      $set: { status: 'ACTIVE' },
      $unset: { ban: 1 },
    });
  });
});
