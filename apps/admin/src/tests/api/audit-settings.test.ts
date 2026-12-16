// @vitest-environment node
import { apiErrors } from '@repo/api';
import { AuditLog, OperationSettings } from '@repo/db';
import { pageResponse } from '@repo/db/schemas';
import * as Sentry from '@sentry/nextjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as listLogs } from '@/app/api/audit-logs/route';
import { GET as getSettings, PUT as putSettings } from '@/app/api/settings/route';
import { requireAdmin } from '@/lib/auth';
import { auditLogSchema } from '@/lib/schema/audit-logs';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  AuditLog: { create: vi.fn(), find: vi.fn(), countDocuments: vi.fn() },
  OperationSettings: { findOne: vi.fn(), findOneAndUpdate: vi.fn() },
}));

const ADMIN = 'eeeeeeeeeeeeeeeeeeeeeeee';
const SETTINGS_ID = 'cccccccccccccccccccccccc';
const at = new Date('2026-12-16T00:00:00.000Z');
const settings = { attendanceRateMin: 70, consecutiveAbsenceAlert: 2, lateCountAlert: 5 };

const ctx = { params: Promise.resolve({}) };
const get = (query = '') => new Request(`http://localhost/api/audit-logs${query}`);
const put = (body: unknown) =>
  putSettings(
    new Request('http://localhost/api/settings', { method: 'PUT', body: JSON.stringify(body) }),
    ctx,
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN, name: '홍길동' } },
    role: 'super_admin',
  } as never);
  vi.mocked(AuditLog.create).mockResolvedValue([] as never);
  vi.mocked(OperationSettings.findOneAndUpdate).mockResolvedValue({ _id: SETTINGS_ID });
});

describe('권한', () => {
  it('admin·manager가 /api/audit-logs, /api/settings를 부르면 403', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    expect((await listLogs(get(), ctx)).status).toBe(403);
    expect((await getSettings(get(), ctx)).status).toBe(403);
    expect((await put(settings)).status).toBe(403);
    expect(vi.mocked(requireAdmin).mock.calls.map((call) => call[1])).toEqual([
      ['super_admin'],
      ['super_admin'],
      ['super_admin'],
    ]);
    expect(OperationSettings.findOneAndUpdate).not.toHaveBeenCalled();
    expect(AuditLog.create).not.toHaveBeenCalled();
  });
});

describe('GET /api/audit-logs', () => {
  const chain = { sort: vi.fn(), skip: vi.fn(), limit: vi.fn(), lean: vi.fn() };
  beforeEach(() => {
    chain.sort.mockReturnValue(chain);
    chain.skip.mockReturnValue(chain);
    chain.limit.mockReturnValue(chain);
    chain.lean.mockResolvedValue([
      {
        _id: SETTINGS_ID,
        actorId: ADMIN,
        actorName: '기록할 때 이름',
        actorRole: 'admin',
        action: 'ATTENDANCE',
        targetId: ADMIN,
        summary: '출결 1건 수정 (조하준)',
        createdAt: at,
      },
    ]);
    vi.mocked(AuditLog.find).mockReturnValue(chain as never);
    vi.mocked(AuditLog.countDocuments).mockResolvedValue(21);
  });

  it('최신순, action 필터, 페이지. 이름·역할은 기록에 저장된 값 그대로', async () => {
    const response = await listLogs(get('?action=ATTENDANCE&page=2'), ctx);
    const body = pageResponse(auditLogSchema.strict()).parse(await response.json());
    expect(body.data[0]?.actor).toEqual({ id: ADMIN, name: '기록할 때 이름', role: 'admin' });
    expect(body.page).toEqual({ page: 2, limit: 20, total: 21, totalPages: 2 });
    expect(AuditLog.find).toHaveBeenCalledWith({ action: 'ATTENDANCE' });
    expect(chain.sort).toHaveBeenCalledWith({ createdAt: -1, _id: -1 });
    expect(chain.skip).toHaveBeenCalledWith(20);
  });

  it('action이 없으면 전체, 목록에 없는 action은 400', async () => {
    expect((await listLogs(get(), ctx)).status).toBe(200);
    expect(AuditLog.find).toHaveBeenCalledWith({});
    expect((await listLogs(get('?action=LOGIN'), ctx)).status).toBe(400);
  });
});

describe('/api/settings', () => {
  const mockSaved = (saved: unknown) =>
    vi.mocked(OperationSettings.findOne).mockReturnValue({ lean: async () => saved } as never);

  it('설정 문서가 없어도 기본값(80·3·4)으로 동작한다', async () => {
    mockSaved(null);
    expect(await (await getSettings(get(), ctx)).json()).toEqual({
      data: { attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 },
    });
  });

  it('저장된 값을 돌려준다', async () => {
    mockSaved({ _id: SETTINGS_ID, key: 'default', ...settings });
    expect(await (await getSettings(get(), ctx)).json()).toEqual({ data: settings });
  });

  it('저장하면 문서 하나를 바꾸고 SETTINGS 기록이 하나 생긴다', async () => {
    const response = await put(settings);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: settings });
    expect(OperationSettings.findOneAndUpdate).toHaveBeenCalledWith(
      { key: 'default' },
      { $set: { ...settings, updatedBy: ADMIN } },
      { upsert: true, returnDocument: 'after' },
    );
    expect(AuditLog.create).toHaveBeenCalledExactlyOnceWith({
      actorId: ADMIN,
      actorName: '홍길동',
      actorRole: 'super_admin',
      action: 'SETTINGS',
      targetId: SETTINGS_ID,
      summary: '운영 설정 변경',
    });
  });

  it('범위를 벗어난 값·소수·빠진 값은 400과 명세 문구, 기록은 없다', async () => {
    const response = await put({ attendanceRateMin: 101, consecutiveAbsenceAlert: 1.5 });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: {
        code: 'VALIDATION_ERROR',
        fields: {
          attendanceRateMin: '1~100 사이의 정수를 입력해 주세요.',
          consecutiveAbsenceAlert: '1~30 사이의 정수를 입력해 주세요.',
          lateCountAlert: '1~100 사이의 정수를 입력해 주세요.',
        },
      },
    });
    expect(AuditLog.create).not.toHaveBeenCalled();
  });

  it('감사 로그 저장이 실패해도 원래 요청은 성공하고, Sentry에는 action과 에러 이름만 보낸다', async () => {
    vi.mocked(AuditLog.create).mockRejectedValue(new TypeError('홍길동 저장 실패'));
    expect((await put(settings)).status).toBe(200);
    expect(Sentry.captureMessage).toHaveBeenCalledExactlyOnceWith('감사 로그 저장 실패', {
      level: 'error',
      tags: { auditAction: 'SETTINGS', auditError: 'TypeError' },
    });
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});
