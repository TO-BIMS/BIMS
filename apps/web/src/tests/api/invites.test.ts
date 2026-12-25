// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Cohort, InviteCode, Student } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/invites/[code]/link/route';
import { GET } from '@/app/api/invites/[code]/route';
import { getMemberSession, requireActiveMember } from '@/lib/auth';

const CODE = 'pKQ7k_NaxR9rfllcbFx8iC78';
const ME = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const OTHER = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const STUDENT_ID = 'cccccccccccccccccccccccc';
const COHORT_ID = 'dddddddddddddddddddddddd';
const DAY_MS = 24 * 60 * 60 * 1000;
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('session'));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn(), requireActiveMember: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(async () => ({ connection: { transaction } })),
  InviteCode: { findOne: vi.fn(), updateOne: vi.fn() },
  Student: { findById: vi.fn(), exists: vi.fn(), updateOne: vi.fn() },
  Cohort: { findById: vi.fn() },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const ctx = { params: Promise.resolve({ code: CODE }) };
const read = async (response: Response) =>
  (await response.json()) as {
    data?: Record<string, unknown>;
    error?: { code: string; message: string };
  };
const invite = (overrides: Record<string, unknown> = {}) => ({
  _id: 'eeeeeeeeeeeeeeeeeeeeeeee',
  code: CODE,
  studentId: STUDENT_ID,
  expiresAt: new Date(Date.now() + DAY_MS),
  ...overrides,
});
const student = (overrides: Record<string, unknown> = {}) => ({
  _id: STUDENT_ID,
  cohortId: COHORT_ID,
  status: 'ENROLLED',
  userId: null,
  ...overrides,
});
const mockInvite = (inviteDoc: object, studentDoc: object = student()) => {
  vi.mocked(InviteCode.findOne).mockReturnValue(lean(inviteDoc) as never);
  vi.mocked(Student.findById).mockReturnValue(lean(studentDoc) as never);
};
const link = (body: unknown = { phone: '010-1234-5678', gender: 'FEMALE', agreeLink: true }) =>
  POST(
    new Request(`http://localhost/api/invites/${CODE}/link`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
    ctx,
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getMemberSession).mockResolvedValue(null);
  vi.mocked(requireActiveMember).mockResolvedValue({ user: { id: ME } } as never);
  vi.mocked(Cohort.findById).mockReturnValue(lean({ name: 'FE 16기' }) as never);
  vi.mocked(Student.exists).mockResolvedValue(null);
  vi.mocked(InviteCode.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
  mockInvite(invite());
});

describe('GET /api/invites/[code]', () => {
  const get = async () => read(await GET(new Request(`http://localhost/api/invites/${CODE}`), ctx));

  it('비로그인: 유효 코드, 기수 이름, linkedToMe false. 아무것도 바꾸지 않는다', async () => {
    expect((await get()).data).toEqual({
      state: 'VALID',
      cohortName: 'FE 16기',
      expiresAt: expect.any(String),
      linkedToMe: false,
    });
    expect(InviteCode.updateOne).not.toHaveBeenCalled();
  });

  it.each([
    [
      '사용됨이 무효·만료보다 먼저',
      invite({ usedAt: new Date(), revokedAt: new Date(), expiresAt: new Date(0) }),
      student(),
      'USED',
    ],
    ['무효', invite({ revokedAt: new Date() }), student(), 'REVOKED'],
    ['DROP 수강생은 무효', invite(), student({ status: 'DROPPED' }), 'REVOKED'],
    ['만료', invite({ expiresAt: new Date(Date.now() - 1000) }), student(), 'EXPIRED'],
  ])('%s', async (_, inviteDoc, studentDoc, state) => {
    mockInvite(inviteDoc, studentDoc);
    expect((await get()).data?.state).toBe(state);
  });

  it('연동한 본인은 linkedToMe true, 연결 해제 후에는 false', async () => {
    vi.mocked(getMemberSession).mockResolvedValue({ user: { id: ME } } as never);
    mockInvite(invite({ usedAt: new Date(), usedBy: ME }), student({ userId: ME }));
    expect((await get()).data?.linkedToMe).toBe(true);

    mockInvite(invite({ usedAt: new Date(), usedBy: ME }), student({ userId: null }));
    expect((await get()).data).toMatchObject({ state: 'USED', linkedToMe: false });
  });

  it('기수가 없으면 500', async () => {
    vi.mocked(Cohort.findById).mockReturnValue(lean(null) as never);
    expect((await get()).error?.code).toBe('INTERNAL');
  });

  it('없는 코드는 404 "존재하지 않는 초대 링크입니다."', async () => {
    vi.mocked(InviteCode.findOne).mockReturnValue(lean(null) as never);
    expect((await get()).error?.message).toBe('존재하지 않는 초대 링크입니다.');
  });
});

describe('POST /api/invites/[code]/link', () => {
  it('연동: 전화번호 숫자만·성별·동의 저장, 코드 사용 처리, 응답에는 기수 이름만', async () => {
    const response = await link();

    expect(response.status).toBe(200);
    expect((await read(response)).data).toEqual({ cohortName: 'FE 16기' });
    expect(InviteCode.updateOne).toHaveBeenCalledWith(
      {
        _id: 'eeeeeeeeeeeeeeeeeeeeeeee',
        usedAt: null,
        revokedAt: null,
        expiresAt: { $gt: expect.any(Date) },
      },
      { $set: { usedAt: expect.any(Date), usedBy: ME } },
      { session: 'session' },
    );
    expect(Student.updateOne).toHaveBeenCalledWith(
      { _id: STUDENT_ID },
      {
        $set: expect.objectContaining({
          phone: '01012345678',
          gender: 'FEMALE',
          userId: ME,
          linkConsent: expect.objectContaining({ kind: 'LINK' }),
        }),
      },
      { session: 'session' },
    );
  });

  it('입력 검증이 코드 상태보다 먼저다 (사용된 코드여도 400)', async () => {
    mockInvite(invite({ usedAt: new Date(), usedBy: OTHER }));
    expect((await link({ phone: '123', gender: 'FEMALE', agreeLink: true })).status).toBe(400);
  });

  it('밴 회원은 403', async () => {
    vi.mocked(requireActiveMember).mockRejectedValue(apiErrors.banned());
    expect((await link()).status).toBe(403);
  });

  it.each([
    [
      '다른 계정이 쓴 코드',
      invite({ usedAt: new Date(), usedBy: OTHER }),
      student({ userId: OTHER }),
      409,
      'CODE_USED',
    ],
    [
      '본인이 연동한 코드',
      invite({ usedAt: new Date(), usedBy: ME }),
      student({ userId: ME }),
      409,
      'ALREADY_LINKED',
    ],
    ['연결 해제 뒤 본인', invite({ usedAt: new Date(), usedBy: ME }), student(), 409, 'CODE_USED'],
    ['무효', invite({ revokedAt: new Date() }), student(), 410, 'INVITE_REVOKED'],
    ['DROP 수강생', invite(), student({ status: 'DROPPED' }), 410, 'INVITE_REVOKED'],
    [
      '만료(30일 경과)',
      invite({ expiresAt: new Date(Date.now() - 1000) }),
      student(),
      410,
      'INVITE_EXPIRED',
    ],
  ])('%s → %i %s', async (_, inviteDoc, studentDoc, status, code) => {
    mockInvite(inviteDoc, studentDoc);
    const response = await link();
    expect(response.status).toBe(status);
    expect((await read(response)).error?.code).toBe(code);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('같은 기수의 다른 수강생과 이미 연동돼 있으면 409 COHORT_ALREADY_LINKED', async () => {
    vi.mocked(Student.exists).mockResolvedValue({ _id: 'x' } as never);
    expect((await read(await link())).error?.code).toBe('COHORT_ALREADY_LINKED');
  });

  it('동시에 먼저 연동된 코드면 409 CODE_USED, 수강생은 바꾸지 않는다', async () => {
    vi.mocked(InviteCode.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    expect((await read(await link())).error?.code).toBe('CODE_USED');
    expect(Student.updateOne).not.toHaveBeenCalled();
  });

  it('저장 직전에 재발급·하차로 무효가 되면 다시 판정해 410 INVITE_REVOKED', async () => {
    vi.mocked(InviteCode.findOne)
      .mockReturnValueOnce(lean(invite()) as never)
      .mockReturnValueOnce(lean(invite({ revokedAt: new Date() })) as never);
    vi.mocked(InviteCode.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    expect((await read(await link())).error?.code).toBe('INVITE_REVOKED');
    expect(InviteCode.updateOne).toHaveBeenCalledWith(
      {
        _id: 'eeeeeeeeeeeeeeeeeeeeeeee',
        usedAt: null,
        revokedAt: null,
        expiresAt: { $gt: expect.any(Date) },
      },
      expect.anything(),
      { session: 'session' },
    );
    expect(Student.updateOne).not.toHaveBeenCalled();
  });
});
