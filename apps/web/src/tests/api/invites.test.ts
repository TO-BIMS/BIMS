// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Application, checkEmailCode, Cohort, InviteCode, Student } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/invites/[code]/link/route';
import { GET } from '@/app/api/invites/[code]/route';
import { getMemberSession, requireActiveMember } from '@/lib/auth';

const CODE = 'pKQ7k_NaxR9rfllcbFx8iC78';
const ME = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const OTHER = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const STUDENT_ID = 'cccccccccccccccccccccccc';
const APPLICATION_ID = 'ffffffffffffffffffffffff';
const COHORT_ID = 'dddddddddddddddddddddddd';
/** 인증한 가입 이메일이 신청 이메일과 같은 회원 */
const member = { id: ME, email: 'hong@example.com', emailVerified: true };
const DAY_MS = 24 * 60 * 60 * 1000;
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('session'));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn(), requireActiveMember: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(async () => ({ connection: { transaction } })),
  getCohortBadges: vi.fn(async () => new Map([[COHORT_ID, 'FE 16']])),
  InviteCode: { findOne: vi.fn(), updateOne: vi.fn() },
  Application: { findById: vi.fn(), updateOne: vi.fn() },
  Student: { findById: vi.fn(), exists: vi.fn(), create: vi.fn(), updateOne: vi.fn() },
  Cohort: { findById: vi.fn() },
  checkEmailCode: vi.fn(),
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
  applicationId: APPLICATION_ID,
  expiresAt: new Date(Date.now() + DAY_MS),
  ...overrides,
});
const student = (overrides: Record<string, unknown> = {}) => ({
  _id: STUDENT_ID,
  status: 'ENROLLED',
  userId: null,
  ...overrides,
});
const pending = {
  _id: APPLICATION_ID,
  cohortId: COHORT_ID,
  name: '홍길동',
  email: 'hong@example.com',
  status: 'ACCEPTED',
};
/** 수강생이 있으면 수강을 확정한 신청, 없으면 확정 대기 신청이다 */
const mockInvite = (
  inviteDoc: object,
  studentDoc: object | null = null,
  applicationStatus = '',
) => {
  vi.mocked(InviteCode.findOne).mockReturnValue(lean(inviteDoc) as never);
  vi.mocked(Application.findById).mockReturnValue(
    lean({
      ...pending,
      ...(studentDoc ? { status: 'CONFIRMED', studentId: STUDENT_ID } : {}),
      ...(applicationStatus ? { status: applicationStatus } : {}),
    }) as never,
  );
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
  vi.mocked(requireActiveMember).mockResolvedValue({ user: member } as never);
  vi.mocked(Cohort.findById).mockReturnValue(lean({ name: 'FE 16기' }) as never);
  vi.mocked(Student.exists).mockResolvedValue(null);
  vi.mocked(InviteCode.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
  vi.mocked(Application.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
  vi.mocked(Student.create).mockResolvedValue([{ _id: STUDENT_ID }] as never);
  vi.mocked(Student.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
  mockInvite(invite());
});

describe('GET /api/invites/[code]', () => {
  const get = async () => read(await GET(new Request(`http://localhost/api/invites/${CODE}`), ctx));

  it('비로그인: 유효 코드, 기수 이름, linkedToMe false. 아무것도 바꾸지 않는다', async () => {
    expect((await get()).data).toEqual({
      state: 'VALID',
      cohortName: 'FE 16기',
      cohortBadge: 'FE 16',
      expiresAt: expect.any(String),
      linkedToMe: false,
      needsEmailCode: true,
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

  it.each(['CANCELED', 'REJECTED'])('신청이 %s이면 무효', async (status) => {
    mockInvite(invite(), null, status);
    expect((await get()).data?.state).toBe('REVOKED');
    expect((await link()).status).toBe(410);
  });

  it('수강을 확정한 본인은 linkedToMe true, 연결 해제 후에는 false', async () => {
    vi.mocked(getMemberSession).mockResolvedValue({ user: { id: ME } } as never);
    mockInvite(invite({ usedAt: new Date(), usedBy: ME }), student({ userId: ME }));
    expect((await get()).data?.linkedToMe).toBe(true);

    mockInvite(invite({ usedAt: new Date(), usedBy: ME }), student({ userId: null }));
    expect((await get()).data).toMatchObject({ state: 'USED', linkedToMe: false });
  });

  it.each([
    ['인증한 가입 이메일이 신청 이메일과 같으면', {}, false],
    ['이메일이 다르면', { email: 'other@example.com' }, true],
    ['이메일이 같아도 인증하지 않았으면', { emailVerified: false }, true],
  ])('%s needsEmailCode %o → %s. 신청 이메일은 응답에 없다', async (_, change, expected) => {
    vi.mocked(getMemberSession).mockResolvedValue({ user: { ...member, ...change } } as never);
    const { data } = await get();
    expect(data?.needsEmailCode).toBe(expected);
    expect(JSON.stringify(data)).not.toContain(pending.email);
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
  it('수강 확정: 전화번호 숫자만·성별·동의로 수강생을 만들고 신청을 확정으로, 코드 사용 처리, 응답에는 기수 이름만', async () => {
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
    expect(Student.create).toHaveBeenCalledExactlyOnceWith(
      [
        {
          applicationId: APPLICATION_ID,
          cohortId: COHORT_ID,
          name: '홍길동',
          email: 'hong@example.com',
          phone: '01012345678',
          gender: 'FEMALE',
          userId: ME,
          linkedAt: expect.any(Date),
          linkConsent: expect.objectContaining({ kind: 'LINK' }),
        },
      ],
      { session: 'session' },
    );
    expect(Application.updateOne).toHaveBeenCalledWith(
      { _id: APPLICATION_ID, status: 'ACCEPTED' },
      {
        $set: { status: 'CONFIRMED', confirmedAt: expect.any(Date), studentId: STUDENT_ID },
      },
      { session: 'session' },
    );
    expect(Student.updateOne).not.toHaveBeenCalled();
  });

  it.each([
    ['다른 사람(이메일이 다름)', { email: 'other@example.com' }],
    ['이메일은 같지만 인증하지 않은 회원', { emailVerified: false }],
  ])('%s은 인증번호 없이는 400이고 수강생이 생기지 않는다', async (_, change) => {
    vi.mocked(requireActiveMember).mockResolvedValue({ user: { ...member, ...change } } as never);
    vi.mocked(checkEmailCode).mockResolvedValueOnce('인증번호 6자리를 입력해 주세요.');
    const response = await link();
    expect(response.status).toBe(400);
    expect((await read(response)).error).toMatchObject({
      fields: { emailCode: '인증번호 6자리를 입력해 주세요.' },
    });
    expect(transaction).not.toHaveBeenCalled();

    // 신청 이메일로 받은 번호가 맞으면 확정된다
    vi.mocked(checkEmailCode).mockResolvedValueOnce(null);
    const body = { phone: '010-1234-5678', gender: 'FEMALE', agreeLink: true };
    expect((await link({ ...body, emailCode: '123456' })).status).toBe(200);
    expect(checkEmailCode).toHaveBeenLastCalledWith('LINK', pending.email, '123456');
  });

  it('인증한 가입 이메일이 신청 이메일과 같으면 번호 없이 확정한다', async () => {
    expect((await link()).status).toBe(200);
    expect(checkEmailCode).not.toHaveBeenCalled();
  });

  it('합격 취소가 먼저 저장되면 410이고 트랜잭션을 되돌려 수강생이 남지 않는다', async () => {
    vi.mocked(Application.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    expect((await read(await link())).error?.code).toBe('INVITE_REVOKED');
    // 콜백이 던져야 MongoDB가 앞서 만든 수강생과 코드 사용을 되돌린다
    await expect(transaction.mock.results[0]!.value).rejects.toThrow();
  });

  it('연결 해제 뒤 다시 연결: 수강생을 새로 만들지 않고 기존 수강생에 계정만 연결한다', async () => {
    mockInvite(invite(), student());
    expect((await link()).status).toBe(200);
    expect(Student.create).not.toHaveBeenCalled();
    expect(Application.updateOne).not.toHaveBeenCalled();
    expect(Student.updateOne).toHaveBeenCalledExactlyOnceWith(
      { _id: STUDENT_ID, userId: null, status: { $ne: 'DROPPED' } },
      { $set: expect.objectContaining({ phone: '01012345678', gender: 'FEMALE', userId: ME }) },
      { session: 'session' },
    );
    expect(Student.exists).toHaveBeenCalledWith({
      cohortId: COHORT_ID,
      userId: ME,
      _id: { $ne: STUDENT_ID },
    });
  });

  it('다시 연결하는 사이 하차했거나 다른 계정이 연결됐으면 410', async () => {
    mockInvite(invite(), student());
    vi.mocked(Student.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    expect((await read(await link())).error?.code).toBe('INVITE_REVOKED');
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
      '본인이 확정한 코드',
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

  it('이미 같은 기수의 수강생으로 등록된 계정이면 409 COHORT_ALREADY_LINKED', async () => {
    vi.mocked(Student.exists).mockResolvedValue({ _id: 'x' } as never);
    expect((await read(await link())).error?.code).toBe('COHORT_ALREADY_LINKED');
  });

  it('동시에 먼저 확정된 코드면 409 CODE_USED, 수강생을 만들지 않는다', async () => {
    vi.mocked(InviteCode.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    expect((await read(await link())).error?.code).toBe('CODE_USED');
    expect(Student.create).not.toHaveBeenCalled();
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
    expect(Student.create).not.toHaveBeenCalled();
  });
});
