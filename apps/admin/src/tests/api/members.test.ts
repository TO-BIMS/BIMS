// @vitest-environment node
import { getMemberBadges } from '@repo/db';
import { errorResponseSchema, pageResponse } from '@repo/db/schemas';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as ban } from '@/app/api/members/[id]/ban/route';
import { POST as unban } from '@/app/api/members/[id]/unban/route';
import { GET as listMembers } from '@/app/api/members/route';
import { requireAdmin } from '@/lib/auth';
import { memberListItemSchema } from '@/lib/schema/members';
import { recordAudit } from '@/lib/server/audit';

const users = { find: vi.fn(), countDocuments: vi.fn(), findOne: vi.fn(), updateOne: vi.fn() };

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  getMemberBadges: vi.fn(),
  memberUsers: () => users,
  toObjectId: (id: string) => id,
}));

const ADMIN = 'eeeeeeeeeeeeeeeeeeeeeeee';
const MEMBER = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const member = (overrides: Record<string, unknown> = {}) => ({
  _id: MEMBER,
  email: 'member@example.com',
  name: '회원',
  status: 'ACTIVE',
  isDemo: true,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  ...overrides,
});

const ctx = { params: Promise.resolve({ id: MEMBER }) };
const post = (url: string, body?: unknown) =>
  new Request(url, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) });
const errorOf = async (response: Response) =>
  errorResponseSchema.parse(await response.json()).error;
const kstDate = (offsetDays: number) =>
  new Date(Date.now() + 9 * 3_600_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);

const expectAudit = (summary: string) =>
  expect(recordAudit).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ role: 'manager' }),
    { action: 'MEMBER', targetId: MEMBER, summary },
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN } },
    role: 'manager',
  } as never);
  vi.mocked(getMemberBadges).mockResolvedValue(new Map());
  users.findOne.mockResolvedValue(member());
});

describe('GET /api/members', () => {
  it('탈퇴 제외, 밴이 만료된 회원은 ACTIVE·ban null', async () => {
    const chain = {
      sort: () => chain,
      skip: () => chain,
      limit: () => chain,
      toArray: async () => [
        member({
          status: 'BANNED',
          ban: { reason: 'x', bannedAt: new Date(), expiresAt: new Date('2020-01-01') },
        }),
        member({
          _id: 'bbbbbbbbbbbbbbbbbbbbbbbb',
          status: 'BANNED',
          ban: { reason: '도배', bannedAt: new Date(), expiresAt: null },
        }),
      ],
    };
    users.find.mockReturnValue(chain);
    users.countDocuments.mockResolvedValue(2);
    const response = await listMembers(
      new Request('http://localhost/api/members?q=a.b&status=BANNED'),
      ctx,
    );
    const body = pageResponse(memberListItemSchema).parse(await response.json());
    expect(body.data.map((item) => item.status)).toEqual(['ACTIVE', 'BANNED']);
    expect(body.data[0]?.ban).toBeNull();
    expect(body.data[1]?.ban).toMatchObject({ reason: '도배', expiresAt: null });

    const filter = users.find.mock.calls[0]?.[0];
    expect(filter.withdrawnAt).toBeNull();
    expect(filter.$and[0]).toMatchObject({ status: 'BANNED' });
    expect(filter.$and[1]).toEqual({
      $or: [
        { email: { $regex: 'a\\.b', $options: 'i' } },
        { name: { $regex: 'a\\.b', $options: 'i' } },
      ],
    });
  });
});

describe('POST /api/members/[id]/ban', () => {
  it('isDemo 회원도 밴할 수 있다. 만료일은 그 날짜 KST 23:59:59.999', async () => {
    const date = kstDate(3);
    const response = await ban(
      post('http://localhost', { reason: ' 도배 ', expiresAt: date }),
      ctx,
    );
    expect(response.status).toBe(200);
    expect(users.updateOne.mock.calls[0]?.[1]).toMatchObject({
      $set: {
        status: 'BANNED',
        ban: { reason: '도배', bannedBy: ADMIN, expiresAt: new Date(`${date}T14:59:59.999Z`) },
      },
    });
    expectAudit('회원 1명 이용 제한');
  });

  it('오늘(KST)은 되고 어제는 400', async () => {
    expect(
      (await ban(post('http://localhost', { reason: 'x', expiresAt: kstDate(0) }), ctx)).status,
    ).toBe(200);
    const response = await ban(
      post('http://localhost', { reason: 'x', expiresAt: kstDate(-1) }),
      ctx,
    );
    expect(await errorOf(response)).toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: { expiresAt: '오늘 이후 날짜를 선택해 주세요.' },
    });
  });

  it('이미 밴이면 409, 사유가 없거나 201자면 400', async () => {
    users.findOne.mockResolvedValue(member({ status: 'BANNED', ban: { expiresAt: null } }));
    expect(await errorOf(await ban(post('http://localhost', { reason: 'x' }), ctx))).toMatchObject({
      code: 'CONFLICT',
      message: '이미 이용이 제한된 회원입니다.',
    });
    expect((await ban(post('http://localhost', { reason: ' ' }), ctx)).status).toBe(400);
    expect((await ban(post('http://localhost', { reason: 'a'.repeat(201) }), ctx)).status).toBe(
      400,
    );
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('없거나 탈퇴한 회원은 404', async () => {
    users.findOne.mockResolvedValue(null);
    expect((await ban(post('http://localhost', { reason: 'x' }), ctx)).status).toBe(404);
  });
});

describe('POST /api/members/[id]/unban', () => {
  it('밴 중이면 해제', async () => {
    users.findOne.mockResolvedValue(member({ status: 'BANNED', ban: { expiresAt: null } }));
    expect((await unban(post('http://localhost'), ctx)).status).toBe(200);
    expect(users.updateOne.mock.calls[0]?.[1]).toMatchObject({
      $set: { status: 'ACTIVE' },
      $unset: { ban: '' },
    });
    expectAudit('회원 1명 이용 제한 해제');
  });

  it('밴이 아니면(만료 포함) 409', async () => {
    users.findOne.mockResolvedValue(
      member({ status: 'BANNED', ban: { expiresAt: new Date('2020-01-01') } }),
    );
    expect(await errorOf(await unban(post('http://localhost'), ctx))).toMatchObject({
      code: 'CONFLICT',
      message: '이용이 제한된 회원이 아닙니다.',
    });
    expect(recordAudit).not.toHaveBeenCalled();
  });
});
