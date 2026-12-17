// @vitest-environment node
import { Attendance, Schedule, Student } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as attendance } from '@/app/api/students/[id]/attendance/route';
import { DELETE as deleteMemo } from '@/app/api/students/[id]/memos/[memo-id]/route';
import { POST as addMemo } from '@/app/api/students/[id]/memos/route';
import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';

const ID = '0123456789abcdef01234567';
const COHORT_ID = 'cccccccccccccccccccccccc';
const ADMIN_ID = 'dddddddddddddddddddddddd';
const MEMO_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const DAY_MS = 24 * 60 * 60 * 1000;

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['dddddddddddddddddddddddd', '데모 관리자']])),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  findMemberUsers: vi.fn(async () => new Map()),
  getCohortBadges: vi.fn(async () => new Map([['cccccccccccccccccccccccc', 'FE 16']])),
  Student: { findById: vi.fn(), updateOne: vi.fn() },
  InviteCode: { find: vi.fn(() => ({ sort: () => ({ lean: async () => [] }) })) },
  Cohort: { find: vi.fn(() => ({ lean: async () => [{ _id: COHORT_ID, name: 'FE 16기' }] })) },
  Schedule: { find: vi.fn() },
  Attendance: { find: vi.fn() },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const read = async (response: Response) =>
  (await response.json()) as { data?: any; error?: { code: string } }; // eslint-disable-line @typescript-eslint/no-explicit-any
const student = (overrides: Record<string, unknown> = {}) => ({
  _id: ID,
  cohortId: COHORT_ID,
  name: '홍길동',
  email: 'hong@example.com',
  status: 'ENROLLED',
  userId: null,
  statusHistory: [],
  infoHistory: [],
  memos: [],
  createdAt: new Date('2026-12-01T00:00:00Z'),
  ...overrides,
});
const classAt = (id: string, daysAgo: number) => {
  const startAt = new Date(Date.now() - daysAgo * DAY_MS - 60 * 1000);
  return {
    _id: id,
    title: '정규 수업',
    startAt,
    endAt: new Date(startAt.getTime() + 30 * 60 * 1000),
  };
};
const getAttendance = (query = '') =>
  attendance(new Request(`http://localhost/api/students/${ID}/attendance${query}`), {
    params: Promise.resolve({ id: ID }),
  });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN_ID } },
    role: 'admin',
  } as never);
  vi.mocked(Student.findById).mockReturnValue(lean(student()) as never);
  vi.mocked(Student.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
});

describe('수강생 출결 (07번)', () => {
  it('요약은 어제까지, 기록은 최근순이고 사유가 있는 수정만 코멘트로', async () => {
    const schedules = [
      classAt('a10000000000000000000001', 3),
      classAt('a20000000000000000000002', 2),
      classAt('a30000000000000000000003', 0),
    ].reverse();
    vi.mocked(Schedule.find).mockReturnValue({ sort: () => lean(schedules) } as never);
    vi.mocked(Attendance.find).mockReturnValue(
      lean([
        {
          scheduleId: 'a10000000000000000000001',
          finalStatus: 'EXCUSED',
          source: 'ADMIN',
          history: [
            {
              field: 'finalStatus',
              from: 'UNCONFIRMED',
              to: 'EXCUSED',
              by: ADMIN_ID,
              at: new Date(),
              reason: '병원',
            },
            { field: 'finalStatus', from: 'EXCUSED', to: 'EXCUSED', by: ADMIN_ID, at: new Date() },
          ],
        },
        {
          scheduleId: 'a20000000000000000000002',
          checkInAt: new Date(),
          entryResult: 'LATE',
          checkOutAt: new Date(),
          finalStatus: 'LATE',
          source: 'QR',
          history: [],
        },
      ]) as never,
    );
    const body = await read(await getAttendance());
    // 오늘 수업(a3)은 시작했어도 요약에서 빼고, 기록 없는 지난 수업은 없다
    expect(body.data.summary).toMatchObject({
      classDays: 2,
      excused: 1,
      late: 1,
      attendanceRate: 100,
    });
    expect(body.data.records.data.map((r: { scheduleId: string }) => r.scheduleId)).toEqual([
      'a30000000000000000000003',
      'a20000000000000000000002',
      'a10000000000000000000001',
    ]);
    expect(body.data.records.data[2].comments).toEqual([
      expect.objectContaining({
        from: 'UNCONFIRMED',
        to: 'EXCUSED',
        reason: '병원',
        by: { id: ADMIN_ID, name: '데모 관리자' },
      }),
    ]);
  });

  it('하차한 수강생: 요약 null, 하차한 날의 수업까지만 조회', async () => {
    const droppedAt = new Date(Date.now() - 5 * DAY_MS);
    vi.mocked(Student.findById).mockReturnValue(
      lean(
        student({
          status: 'DROPPED',
          drop: { type: 'DROP_OUT', reason: 'x', droppedBy: ADMIN_ID, droppedAt },
        }),
      ) as never,
    );
    vi.mocked(Schedule.find).mockReturnValue({ sort: () => lean([]) } as never);
    vi.mocked(Attendance.find).mockReturnValue(lean([]) as never);
    const body = await read(await getAttendance());
    expect(body.data.summary).toBeNull();
    const until = vi.mocked(Schedule.find).mock.calls[0]![0] as unknown as {
      startAt: { $lte: Date };
    };
    expect(until.startAt.$lte.getTime()).toBeLessThan(Date.now() - 3 * DAY_MS);
    expect(until.startAt.$lte.getTime()).toBeGreaterThan(droppedAt.getTime());
  });
});

describe('관리자 메모 (07번)', () => {
  const post = (content: unknown) =>
    addMemo(
      new Request(`http://localhost/api/students/${ID}/memos`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content }),
      }),
      { params: Promise.resolve({ id: ID }) },
    );

  it('추가: 201, 감사 로그에 메모 내용은 없다', async () => {
    const response = await post('  진로 면담 예정 ');
    expect(response.status).toBe(201);
    expect(Student.updateOne).toHaveBeenCalledWith(
      { _id: ID },
      { $push: { memos: { content: '진로 면담 예정', by: ADMIN_ID, at: expect.any(Date) } } },
    );
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'STUDENT',
      targetId: ID,
      summary: '수강생 1명 메모 추가 (홍길동)',
    });
  });

  it('추가: 빈 값·1000자 초과는 400', async () => {
    expect((await post('   ')).status).toBe(400);
    expect((await post('가'.repeat(1001))).status).toBe(400);
    expect(Student.updateOne).not.toHaveBeenCalled();
  });

  it('삭제: 없는 메모면 404, 감사 로그 없음', async () => {
    vi.mocked(Student.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    const response = await deleteMemo(new Request('http://localhost', { method: 'DELETE' }), {
      params: Promise.resolve({ id: ID, 'memo-id': MEMO_ID }),
    });
    expect(response.status).toBe(404);
    expect(recordAudit).not.toHaveBeenCalled();
  });
});
