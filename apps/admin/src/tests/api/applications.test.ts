// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Application, InviteCode, Student } from '@repo/db';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as accept } from '@/app/api/applications/[id]/accept/route';
import {
  DELETE as deletePortfolio,
  GET as portfolio,
} from '@/app/api/applications/[id]/portfolio/route';
import { POST as reject } from '@/app/api/applications/[id]/reject/route';
import { POST as review } from '@/app/api/applications/[id]/review/route';
import { GET as list } from '@/app/api/applications/route';
import { requireAdmin } from '@/lib/auth';
import { notify } from '@/lib/email';
import { recordAudit } from '@/lib/server/audit';
import { createDownloadUrl, deleteObject } from '@/lib/storage';

const ID = '0123456789abcdef01234567';
const COHORT_ID = 'cccccccccccccccccccccccc';
const ADMIN_ID = 'dddddddddddddddddddddddd';
const STUDENT_ID = 'eeeeeeeeeeeeeeeeeeeeeeee';
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('session'));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['dddddddddddddddddddddddd', '데모 관리자']])),
}));
vi.mock('@/lib/email', () => ({
  notify: { accepted: vi.fn(async () => 'SENT'), rejected: vi.fn(async () => 'SENT') },
}));
vi.mock('@/lib/storage', () => ({
  createDownloadUrl: vi.fn(async () => 'https://r2/presigned'),
  deleteObject: vi.fn(async () => true),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(async () => ({
    connection: { transaction },
    Types: {
      ObjectId: class {
        toString = () => 'eeeeeeeeeeeeeeeeeeeeeeee';
      },
    },
  })),
  Application: {
    find: vi.fn(),
    countDocuments: vi.fn(),
    findById: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
  },
  Cohort: { find: vi.fn(), findById: vi.fn() },
  Course: { findById: vi.fn() },
  Student: { create: vi.fn() },
  InviteCode: { create: vi.fn(), updateOne: vi.fn() },
}));

const { Cohort, Course } = await import('@repo/db');
const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const ctx = { params: Promise.resolve({ id: ID }) };
const post = (route: typeof accept) =>
  route(new Request(`http://localhost/api/applications/${ID}`, { method: 'POST' }), ctx);
const read = async (response: Response) =>
  (await response.json()) as { data?: any; error?: { code: string } }; // eslint-disable-line @typescript-eslint/no-explicit-any

const application = (overrides: Record<string, unknown> = {}) => ({
  _id: ID,
  cohortId: COHORT_ID,
  name: '홍길동',
  email: 'hong@example.com',
  status: 'SUBMITTED',
  portfolio: {
    key: 'applications/a.pdf',
    fileName: '포트폴리오_홍길동.pdf',
    size: 10,
    mime: 'application/pdf',
  },
  createdAt: new Date('2026-12-10T00:00:00Z'),
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('APP_BASE_URL', 'https://dev.bims.kr');
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN_ID } },
    role: 'admin',
  } as never);
  vi.mocked(Application.findById).mockReturnValue(lean(application()) as never);
  vi.mocked(Application.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
  vi.mocked(Cohort.find).mockReturnValue(lean([{ _id: COHORT_ID, name: 'FE 17기' }]) as never);
  vi.mocked(Cohort.findById).mockReturnValue(
    lean({ name: 'FE 17기', number: 17, courseId: 'x' }) as never,
  );
  vi.mocked(Course.findById).mockReturnValue(lean({ code: 'FE' }) as never);
});
afterEach(() => vi.unstubAllEnvs());

describe('신청 관리 API', () => {
  it('manager는 목록 403', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    const response = await list(new Request('http://localhost/api/applications'), {
      params: Promise.resolve({}),
    });
    expect(response.status).toBe(403);
  });

  it('검토 시작: REVIEWING, 메일 없음, 감사 로그. 이미 검토 중이면 409', async () => {
    vi.mocked(Application.findOneAndUpdate).mockReturnValue(
      lean(
        application({ status: 'REVIEWING', reviewedBy: ADMIN_ID, reviewedAt: new Date() }),
      ) as never,
    );

    const body = await read(await post(review));

    expect(body.data).toMatchObject({ status: 'REVIEWING', reviewedBy: { name: '데모 관리자' } });
    expect(notify.accepted).not.toHaveBeenCalled();
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'APPLICATION',
      targetId: ID,
      summary: 'FE 17기 신청 검토 시작',
    });

    vi.mocked(Application.findById).mockReturnValue(
      lean(application({ status: 'REVIEWING' })) as never,
    );
    expect((await read(await post(review))).error?.code).toBe('ALREADY_REVIEWING');
  });

  it('검토 중에서 승인: 수강생·초대 코드 30일, 포트폴리오 삭제, 합격 메일에 초대 링크', async () => {
    vi.mocked(Application.findById).mockReturnValue(
      lean(application({ status: 'REVIEWING' })) as never,
    );

    const body = await read(await post(accept));

    expect(body.data).toEqual({ studentId: STUDENT_ID, email: 'SENT' });
    expect(Student.create).toHaveBeenCalledWith(
      [expect.objectContaining({ name: '홍길동', email: 'hong@example.com', applicationId: ID })],
      { session: 'session' },
    );
    const [[invite]] = vi.mocked(InviteCode.create).mock.calls[0]! as unknown as [
      [{ code: string; expiresAt: Date }],
    ];
    expect(invite.code).toHaveLength(24);
    expect(invite.expiresAt.getTime() - Date.now()).toBeGreaterThan(29 * 24 * 3600_000);
    expect(deleteObject).toHaveBeenCalledWith('applications/a.pdf');
    expect(Application.updateOne).toHaveBeenLastCalledWith(
      { _id: ID },
      {
        $set: { 'portfolio.deletedAt': expect.any(Date) },
        $unset: { 'portfolio.deleteError': '' },
      },
    );
    expect(notify.accepted).toHaveBeenCalledWith(
      expect.objectContaining({
        inviteUrl: `https://dev.bims.kr/invite/${invite.code}`,
        cohort: { courseCode: 'FE', number: 17 },
      }),
    );
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'APPLICATION',
      targetId: ID,
      summary: 'FE 17기 신청 합격 처리',
    });
  });

  it('승인 메일이 가지 않으면 초대 코드에 기록하고, 갔으면 기록하지 않는다', async () => {
    await post(accept);
    expect(InviteCode.updateOne).not.toHaveBeenCalled();

    vi.mocked(notify.accepted).mockResolvedValueOnce('FAILED');
    expect((await read(await post(accept))).data.email).toBe('FAILED');
    const [[invite]] = vi.mocked(InviteCode.create).mock.calls[1]! as unknown as [
      [{ code: string }],
    ];
    expect(InviteCode.updateOne).toHaveBeenCalledWith(
      { code: invite.code },
      { $set: { emailFailedAt: expect.any(Date) } },
    );
  });

  it('이미 처리된 신청 승인은 409, APP_BASE_URL이 없으면 아무것도 바꾸지 않는다', async () => {
    vi.mocked(Application.findById).mockReturnValue(
      lean(application({ status: 'ACCEPTED' })) as never,
    );
    expect((await read(await post(accept))).error?.code).toBe('ALREADY_DECIDED');

    vi.stubEnv('APP_BASE_URL', '');
    vi.mocked(Application.findById).mockReturnValue(lean(application()) as never);
    expect((await post(accept)).status).toBe(500);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('불합격: R2 삭제가 실패하면 deleteError만 남기고 처리는 유지', async () => {
    vi.mocked(deleteObject).mockResolvedValueOnce(false);

    const body = await read(await post(reject));

    expect(body.data).toEqual({ email: 'SENT' });
    expect(Application.updateOne).toHaveBeenCalledWith(
      { _id: ID, status: { $in: ['SUBMITTED', 'REVIEWING'] } },
      { $set: expect.objectContaining({ status: 'REJECTED', decidedBy: ADMIN_ID }) },
      { session: undefined },
    );
    expect(Application.updateOne).toHaveBeenLastCalledWith(
      { _id: ID },
      { $set: { 'portfolio.deleteError': '파일 삭제에 실패했습니다.' } },
    );
    expect(notify.rejected).toHaveBeenCalled();
  });

  it('포트폴리오: 처리 전 5분 주소, 삭제 후 410', async () => {
    const get = () =>
      portfolio(new Request(`http://localhost/api/applications/${ID}/portfolio`), ctx);
    expect((await read(await get())).data.url).toBe('https://r2/presigned');

    vi.mocked(Application.findById).mockReturnValue(
      lean(
        application({ portfolio: { ...application().portfolio, deletedAt: new Date() } }),
      ) as never,
    );
    const deleted = await get();
    expect(deleted.status).toBe(410);
    expect((await read(deleted)).error?.code).toBe('PORTFOLIO_DELETED');
  });

  it('포트폴리오: 처리된 신청은 파일 삭제에 실패했어도 410', async () => {
    vi.mocked(Application.findById).mockReturnValue(
      lean(
        application({
          status: 'REJECTED',
          decidedAt: new Date(),
          portfolio: { ...application().portfolio, deleteError: '파일 삭제에 실패했습니다.' },
        }),
      ) as never,
    );
    const response = await portfolio(
      new Request(`http://localhost/api/applications/${ID}/portfolio`),
      ctx,
    );
    expect(response.status).toBe(410);
    expect(createDownloadUrl).not.toHaveBeenCalled();
  });
});

describe('DELETE /api/applications/[id]/portfolio: 자동 삭제에 실패한 파일을 다시 지운다', () => {
  const remove = () => post(deletePortfolio);
  const rejected = (portfolio: Record<string, unknown> = {}) =>
    application({
      status: 'REJECTED',
      decidedAt: new Date(),
      decidedBy: ADMIN_ID,
      portfolio: { ...application().portfolio, ...portfolio },
    });
  const failed = rejected({ deleteError: '파일 삭제에 실패했습니다.' });

  it('성공하면 삭제 시각을 넣고 실패 기록을 지운다. 감사 로그는 남기고 메일은 없다', async () => {
    vi.mocked(Application.findById)
      .mockReturnValueOnce(lean(failed) as never)
      .mockReturnValueOnce(lean(rejected({ deletedAt: new Date() })) as never);

    const body = await read(await remove());

    expect(body.data).toMatchObject({ status: 'REJECTED', portfolio: { state: 'DELETED' } });
    expect(Application.updateOne).toHaveBeenCalledExactlyOnceWith(
      { _id: ID },
      {
        $set: { 'portfolio.deletedAt': expect.any(Date) },
        $unset: { 'portfolio.deleteError': '' },
      },
    );
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'APPLICATION',
      targetId: ID,
      summary: 'FE 17기 신청 포트폴리오 삭제',
    });
    expect(notify.rejected).not.toHaveBeenCalled();
  });

  it('또 실패해도 200이고 AVAILABLE이다. 감사 로그는 없다', async () => {
    vi.mocked(Application.findById).mockReturnValue(lean(failed) as never);
    vi.mocked(deleteObject).mockResolvedValueOnce(false);
    const response = await remove();
    expect(response.status).toBe(200);
    expect((await read(response)).data.portfolio.state).toBe('AVAILABLE');
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it.each(['SUBMITTED', 'REVIEWING'])('%s이면 409이고 파일을 지우지 않는다', async (status) => {
    vi.mocked(Application.findById).mockReturnValue(lean(application({ status })) as never);
    const response = await remove();
    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('NOT_DECIDED');
    expect(deleteObject).not.toHaveBeenCalled();
  });

  it('이미 삭제됐으면 아무것도 바꾸지 않고 200, 포트폴리오가 없으면 404', async () => {
    vi.mocked(Application.findById).mockReturnValue(
      lean(rejected({ deletedAt: new Date() })) as never,
    );
    expect((await remove()).status).toBe(200);
    vi.mocked(Application.findById).mockReturnValue(
      lean({ ...rejected(), portfolio: undefined }) as never,
    );
    expect((await remove()).status).toBe(404);
    expect(deleteObject).not.toHaveBeenCalled();
    expect(Application.updateOne).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('권한이 없으면 403이고 조회도 하지 않는다', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    expect((await remove()).status).toBe(403);
    expect(Application.findById).not.toHaveBeenCalled();
  });
});
