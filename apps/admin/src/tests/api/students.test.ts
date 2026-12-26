// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Application, InviteCode, Student } from '@repo/db';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as drop } from '@/app/api/students/[id]/drop/route';
import { POST as invite } from '@/app/api/students/[id]/invite/route';
import { POST as restore } from '@/app/api/students/[id]/restore/route';
import { GET as getOne, PATCH } from '@/app/api/students/[id]/route';
import { POST as changeStatus } from '@/app/api/students/[id]/status/route';
import { POST as unlink } from '@/app/api/students/[id]/unlink/route';
import { GET as list } from '@/app/api/students/route';
import { requireAdmin } from '@/lib/auth';
import { notify } from '@/lib/email';
import { recordAudit } from '@/lib/server/audit';

const ID = '0123456789abcdef01234567';
const COHORT_ID = 'cccccccccccccccccccccccc';
const ADMIN_ID = 'dddddddddddddddddddddddd';
const APPLICATION_ID = 'ffffffffffffffffffffffff';
const USER_ID = 'eeeeeeeeeeeeeeeeeeeeeeee';
const OLD = new Date('2026-12-01T00:00:00Z');
const NEW = new Date('2026-12-10T00:00:00Z');
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('session'));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['dddddddddddddddddddddddd', '데모 관리자']])),
}));
vi.mock('@/lib/email', () => ({ notify: { accepted: vi.fn(async () => 'SENT') } }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(async () => ({ connection: { transaction } })),
  findMemberUsers: vi.fn(async () => new Map()),
  getCohortBadges: vi.fn(async () => new Map([['cccccccccccccccccccccccc', 'FE 16']])),
  Application: { findById: vi.fn(), updateOne: vi.fn() },
  Student: { find: vi.fn(), countDocuments: vi.fn(), findById: vi.fn(), updateOne: vi.fn() },
  InviteCode: {
    find: vi.fn(),
    findOne: vi.fn(),
    updateMany: vi.fn(),
    updateOne: vi.fn(),
    create: vi.fn(),
  },
  Cohort: { find: vi.fn(), findById: vi.fn() },
  Course: { findById: vi.fn() },
}));

const { Cohort, Course } = await import('@repo/db');
const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const latestCode = (createdAt: Date, emailFailedAt?: Date) =>
  vi.mocked(InviteCode.findOne).mockReturnValue({
    sort: () => ({ session: () => lean({ createdAt, emailFailedAt }) }),
  } as never);
const sorted = (value: unknown) => ({ sort: vi.fn().mockReturnValue(lean(value)) });
const ctx = { params: Promise.resolve({ id: ID }) };
const call = (route: typeof drop, method: string, body?: unknown) =>
  route(
    new Request(`http://localhost/api/students/${ID}`, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    ctx,
  );
const read = async (response: Response) =>
  (await response.json()) as {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: any;
    error?: { code: string; message: string; retryAfterSec?: number };
  };

const student = (overrides: Record<string, unknown> = {}) => ({
  _id: ID,
  cohortId: COHORT_ID,
  applicationId: APPLICATION_ID,
  name: '홍길동',
  email: 'hong@example.com',
  status: 'ENROLLED',
  userId: null,
  statusHistory: [
    { from: 'ENROLLED', to: 'ON_LEAVE', by: ADMIN_ID, at: OLD },
    { from: 'ON_LEAVE', to: 'ENROLLED', by: ADMIN_ID, at: NEW, reason: '복학' },
  ],
  infoHistory: [],
  memos: [{ _id: 'aaaaaaaaaaaaaaaaaaaaaaaa', content: '면담 예정', by: ADMIN_ID, at: OLD }],
  createdAt: OLD,
  ...overrides,
});
const codes = [
  {
    code: 'new-secret',
    applicationId: APPLICATION_ID,
    expiresAt: new Date('2099-01-01'),
    createdAt: NEW,
  },
  {
    code: 'old-secret',
    applicationId: APPLICATION_ID,
    expiresAt: NEW,
    revokedAt: NEW,
    createdAt: OLD,
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('APP_BASE_URL', 'https://dev.bims.kr');
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN_ID } },
    role: 'admin',
  } as never);
  vi.mocked(Student.findById).mockReturnValue(lean(student()) as never);
  vi.mocked(Student.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
  vi.mocked(Application.findById).mockReturnValue(
    lean({
      _id: APPLICATION_ID,
      cohortId: COHORT_ID,
      name: '신청 때 이름',
      email: 'old@example.com',
      status: 'CONFIRMED',
    }) as never,
  );
  vi.mocked(Application.updateOne).mockResolvedValue({ matchedCount: 1 } as never);
  vi.mocked(InviteCode.find).mockReturnValue(sorted(codes) as never);
  latestCode(OLD);
  vi.mocked(Cohort.find).mockReturnValue(lean([{ _id: COHORT_ID, name: 'FE 16기' }]) as never);
  vi.mocked(Cohort.findById).mockReturnValue(lean({ number: 16, courseId: 'x' }) as never);
  vi.mocked(Course.findById).mockReturnValue(lean({ code: 'FE' }) as never);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('수강생 관리 API (07번)', () => {
  it('목록은 STUDENTS_VIEW 권한이 없으면 403', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    const response = await list(new Request('http://localhost/api/students'), {
      params: Promise.resolve({}),
    });
    expect(response.status).toBe(403);
    expect(requireAdmin).toHaveBeenCalledWith(expect.anything(), 'STUDENTS_VIEW');
  });

  it('목록: 이메일까지만 있고 계정 연결·초대 코드 상태가 없다', async () => {
    vi.mocked(Student.find).mockReturnValue({
      sort: () => ({ skip: () => ({ limit: () => lean([student()]) }) }),
    } as never);
    vi.mocked(Student.countDocuments).mockResolvedValue(1 as never);
    const response = await list(new Request('http://localhost/api/students?q=홍'), {
      params: Promise.resolve({}),
    });
    const body = await read(response);
    expect(body.data[0]).toEqual({
      id: ID,
      cohortId: COHORT_ID,
      cohortName: 'FE 16기',
      cohortBadge: 'FE 16',
      name: '홍길동',
      email: 'hong@example.com',
      status: 'ENROLLED',
      createdAt: OLD.toISOString(),
    });
  });

  it('상세: 뱃지, 이력·메모 최신순, 코드 문자열은 내보내지 않는다', async () => {
    const body = await read(await getOne(new Request('http://localhost'), ctx));
    expect(body.data.cohortBadge).toBe('FE 16');
    expect(body.data.statusHistory[0]).toMatchObject({ to: 'ENROLLED', reason: '복학' });
    expect(body.data.invite).toEqual({
      state: 'VALID',
      expiresAt: '2099-01-01T00:00:00.000Z',
      emailFailed: false,
    });
    expect(JSON.stringify(body.data)).not.toContain('secret');
    expect(body.data.memos[0]).toMatchObject({
      id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
      by: { name: '데모 관리자' },
    });
  });

  it('상세: 계정이 연결된 수강생은 초대 코드를 조회하지 않고 invite가 null', async () => {
    vi.mocked(Student.findById).mockReturnValue(lean(student({ userId: USER_ID })) as never);
    const body = await read(await getOne(new Request('http://localhost'), ctx));
    expect(body.data.invite).toBeNull();
    expect(InviteCode.find).not.toHaveBeenCalled();
  });

  it('정보 수정: 바뀐 필드만 infoHistory에 남긴다', async () => {
    const response = await call(PATCH, 'PATCH', { name: '홍길동', phone: '010-1234-5678' });
    expect(response.status).toBe(200);
    const update = vi.mocked(Student.updateOne).mock.calls[0]![1] as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(update.$set).toEqual({ phone: '01012345678' });
    expect(update.$push.infoHistory.$each).toEqual([
      expect.objectContaining({ field: 'phone', from: null, to: '01012345678' }),
    ]);
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'STUDENT',
      targetId: ID,
      summary: '수강생 1명 정보 수정 (홍길동)',
    });
  });

  it('정보 수정: 모두 같은 값이면 200, 저장·감사 로그 없음', async () => {
    const response = await call(PATCH, 'PATCH', { name: '홍길동' });
    expect(response.status).toBe(200);
    expect(Student.updateOne).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('상태 변경: statusHistory를 남기고, 같은 상태·하차한 수강생은 409', async () => {
    const ok = await call(changeStatus, 'POST', { to: 'COMPLETED' });
    expect(ok.status).toBe(200);
    expect(Student.updateOne).toHaveBeenCalledWith(
      { _id: ID, status: 'ENROLLED' },
      expect.objectContaining({
        $push: { statusHistory: expect.objectContaining({ from: 'ENROLLED', to: 'COMPLETED' }) },
      }),
    );

    const same = await read(await call(changeStatus, 'POST', { to: 'ENROLLED' }));
    expect(same.error?.code).toBe('SAME_STATUS');

    vi.mocked(Student.findById).mockReturnValue(lean(student({ status: 'DROPPED' })) as never);
    const dropped = await read(await call(changeStatus, 'POST', { to: 'ENROLLED' }));
    expect(dropped.error?.message).toBe('하차한 수강생입니다. 먼저 복귀 처리해 주세요.');
  });

  it('하차: 상태·기록과 쓰지 않은 코드 무효를 한 트랜잭션으로. 이미 하차면 409', async () => {
    const response = await call(drop, 'POST', { type: 'DROP_OUT', reason: '개인 사정' });
    expect(response.status).toBe(200);
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(InviteCode.updateMany).toHaveBeenCalledWith(
      { applicationId: APPLICATION_ID, usedAt: null, revokedAt: null },
      { $set: { revokedAt: expect.any(Date) } },
      { session: 'session' },
    );
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'STUDENT',
      targetId: ID,
      summary: '수강생 1명 하차 처리 (홍길동)',
    });

    vi.mocked(Student.findById).mockReturnValue(lean(student({ status: 'DROPPED' })) as never);
    const again = await read(await call(drop, 'POST', { type: 'DROP_OUT', reason: '개인 사정' }));
    expect(again.error).toMatchObject({
      code: 'STUDENT_DROPPED',
      message: '이미 하차한 수강생입니다.',
    });
  });

  it('복귀: 하차 상태가 아니면 409 NOT_DROPPED', async () => {
    vi.mocked(Student.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    const body = await read(await call(restore, 'POST'));
    expect(body.error?.code).toBe('NOT_DROPPED');
  });

  it('초대 재발송: 이전 코드 무효 + 새 코드 + 메일은 수강생의 이름·이메일로. 연결됨·하차면 409', async () => {
    const body = await read(await call(invite, 'POST'));
    expect(body.data).toMatchObject({ email: 'SENT' });
    expect(InviteCode.updateMany).toHaveBeenCalledTimes(1);
    expect(InviteCode.create).toHaveBeenCalledTimes(1);
    expect(notify.accepted).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'hong@example.com',
        name: '홍길동',
        cohort: { courseCode: 'FE', number: 16 },
      }),
    );

    vi.mocked(Student.findById).mockReturnValue(lean(student({ userId: USER_ID })) as never);
    expect((await read(await call(invite, 'POST'))).error?.code).toBe('ALREADY_LINKED');

    vi.mocked(Student.findById).mockReturnValue(lean(student({ status: 'DROPPED' })) as never);
    expect((await read(await call(invite, 'POST'))).error?.code).toBe('STUDENT_DROPPED');
  });

  it('초대 재발송: 60초 안이면 429이고 코드와 메일을 만들지 않는다. 60초가 지나면 보낸다', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: NEW });
    latestCode(new Date(NEW.getTime() - 59_000));
    const response = await call(invite, 'POST');
    expect(response.status).toBe(429);
    expect((await read(response)).error).toMatchObject({
      code: 'RATE_LIMITED',
      message: '방금 초대 메일을 보냈습니다. 잠시 후 다시 시도해 주세요.',
      retryAfterSec: 1,
    });
    expect(InviteCode.updateMany).not.toHaveBeenCalled();
    expect(InviteCode.create).not.toHaveBeenCalled();
    expect(notify.accepted).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();

    latestCode(new Date(NEW.getTime() - 60_000));
    expect((await call(invite, 'POST')).status).toBe(200);
    expect(notify.accepted).toHaveBeenCalledTimes(1);
    expect(InviteCode.updateOne).not.toHaveBeenCalled();
  });

  it.each(['FAILED', 'SKIPPED_DAILY_LIMIT', 'SKIPPED_NO_KEY'] as const)(
    '초대 재발송: 메일이 %s이면 코드에 기록하고, 60초 안에도 다시 보낼 수 있다',
    async (result) => {
      vi.mocked(notify.accepted).mockResolvedValueOnce(result);
      expect((await read(await call(invite, 'POST'))).data.email).toBe(result);
      const [[created]] = vi.mocked(InviteCode.create).mock.calls[0]! as unknown as [
        [{ code: string }],
      ];
      expect(InviteCode.updateOne).toHaveBeenCalledWith(
        { code: created.code },
        { $set: { emailFailedAt: expect.any(Date) } },
      );

      latestCode(new Date(), new Date());
      expect((await read(await call(invite, 'POST'))).data.email).toBe('SENT');
    },
  );

  it('초대 재발송: 동시에 두 번 요청해도 한 번만 보낸다', async () => {
    // MongoDB처럼: 시작할 때의 값을 읽고, 그 뒤 다른 트랜잭션이 같은 신청 문서를 고쳤으면 처음부터 다시 실행한다
    let version = 0;
    let latest = OLD;
    let conflicts = 0;
    vi.mocked(InviteCode.findOne).mockImplementation(
      () =>
        ({
          sort: () => ({
            session: (session: { latest: Date }) => lean({ createdAt: session.latest }),
          }),
        }) as never,
    );
    const runTransaction = async (run: (session: unknown) => Promise<void>): Promise<void> => {
      const session = { version, latest };
      await run(session);
      const locked = vi
        .mocked(Application.updateOne)
        .mock.calls.some((args) => (args[2] as { session?: unknown })?.session === session);
      if (locked && session.version !== version) {
        conflicts += 1;
        return runTransaction(run);
      }
      version += 1;
      latest = new Date();
    };
    transaction.mockImplementationOnce(runTransaction).mockImplementationOnce(runTransaction);

    const responses = await Promise.all([call(invite, 'POST'), call(invite, 'POST')]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 429]);
    expect(conflicts).toBe(1);
    expect(notify.accepted).toHaveBeenCalledTimes(1);
  });

  it('초대 재발송: APP_BASE_URL이 없으면 아무것도 바꾸지 않고 500', async () => {
    vi.stubEnv('APP_BASE_URL', '');
    const response = await call(invite, 'POST');
    expect(response.status).toBe(500);
    expect(InviteCode.create).not.toHaveBeenCalled();
    expect(notify.accepted).not.toHaveBeenCalled();
  });

  it('계정 연결 해제: 회원 연결만 지우고, 연결된 계정이 없으면 409 NOT_LINKED', async () => {
    const ok = await call(unlink, 'POST');
    expect(ok.status).toBe(200);
    expect(Student.updateOne).toHaveBeenCalledWith(
      { _id: ID, userId: { $ne: null } },
      { $set: { userId: null }, $unset: { linkedAt: 1 } },
    );
    expect(InviteCode.updateMany).not.toHaveBeenCalled();

    vi.mocked(Student.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    expect((await read(await call(unlink, 'POST'))).error?.code).toBe('NOT_LINKED');
  });
});
