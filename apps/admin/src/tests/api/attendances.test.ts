// @vitest-environment node
import { Attendance, Cohort, Schedule, Student } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as options } from '@/app/api/attendances/options/route';
import { GET, PUT } from '@/app/api/attendances/route';
import { GET as unconfirmed } from '@/app/api/attendances/unconfirmed/route';
import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';

const ADMIN_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const COHORT_ID = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const SCHEDULE_ID = 'cccccccccccccccccccccccc';
const STUDENT_A = 'dddddddddddddddddddddddd';
const STUDENT_B = 'eeeeeeeeeeeeeeeeeeeeeeee';
const DAY = 24 * 60 * 60 * 1000;

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const sorted = (value: unknown) => ({ sort: vi.fn(() => lean(value)) });

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  Attendance: { find: vi.fn(), findOne: vi.fn(), findOneAndUpdate: vi.fn() },
  Cohort: { exists: vi.fn(), find: vi.fn(), findById: vi.fn() },
  Schedule: { find: vi.fn(), findOne: vi.fn() },
  Student: { find: vi.fn(), findOne: vi.fn() },
}));

/** 지난 수업(어제 하루 종일 끝난 수업) */
const pastClass = (overrides: Record<string, unknown> = {}) => ({
  _id: SCHEDULE_ID,
  cohortId: COHORT_ID,
  title: '정규 수업',
  startAt: new Date(Date.now() - 2 * DAY),
  endAt: new Date(Date.now() - 2 * DAY + 9 * 60 * 60 * 1000),
  canceledAt: null,
  ...overrides,
});
const students = [
  { _id: STUDENT_A, name: '가수강', cohortId: COHORT_ID },
  { _id: STUDENT_B, name: '나수강', cohortId: COHORT_ID },
];
const record = (overrides: Record<string, unknown> = {}) => ({
  _id: 'ffffffffffffffffffffffff',
  scheduleId: SCHEDULE_ID,
  studentId: STUDENT_A,
  checkInAt: new Date(Date.now() - 2 * DAY + 60_000),
  entryResult: 'LATE',
  finalStatus: 'LATE',
  source: 'QR',
  updatedAt: new Date(),
  ...overrides,
});
const send = (method: string, url: string, body?: unknown) =>
  new Request(`http://localhost${url}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = { params: Promise.resolve({}) };
const read = async (response: Response) =>
  (await response.json()) as { data?: any; error?: { code: string; message: string } }; // eslint-disable-line @typescript-eslint/no-explicit-any
const update = {
  scheduleId: SCHEDULE_ID,
  studentId: STUDENT_A,
  finalStatus: 'EXCUSED',
  reason: '병가',
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN_ID, name: '데모매니저' } },
    role: 'manager',
  } as never);
  vi.mocked(Cohort.findById).mockReturnValue(lean({ name: 'FE 16기' }) as never);
  vi.mocked(Cohort.find).mockReturnValue(lean([{ _id: COHORT_ID, name: 'FE 16기' }]) as never);
  vi.mocked(Schedule.findOne).mockReturnValue(lean(pastClass()) as never);
  vi.mocked(Student.find).mockReturnValue(sorted(students) as never);
  vi.mocked(Attendance.find).mockReturnValue(lean([record()]) as never);
});

describe('GET /api/attendances/options', () => {
  it('cohortId가 없으면 400', async () => {
    expect((await options(send('GET', '/api/attendances/options'), ctx)).status).toBe(400);
  });

  it('없는 기수는 404', async () => {
    vi.mocked(Cohort.exists).mockResolvedValue(null);
    const response = await options(
      send('GET', `/api/attendances/options?cohortId=${COHORT_ID}`),
      ctx,
    );
    expect(response.status).toBe(404);
  });

  it('고른 날짜(KST)의 수업만, 휴강 포함', async () => {
    vi.mocked(Cohort.exists).mockResolvedValue({ _id: COHORT_ID } as never);
    vi.mocked(Schedule.find).mockReturnValue(
      sorted([pastClass({ canceledAt: new Date() })]) as never,
    );
    const { data } = await read(
      await options(
        send('GET', `/api/attendances/options?cohortId=${COHORT_ID}&date=2026-12-15`),
        ctx,
      ),
    );
    expect(data.schedules).toHaveLength(1);
    expect(data.schedules[0].canceledAt).not.toBeNull();
    expect(Schedule.find).toHaveBeenCalledWith({
      cohortId: COHORT_ID,
      type: 'CLASS',
      startAt: {
        $gte: new Date('2026-12-15T00:00:00+09:00'),
        $lt: new Date('2026-12-16T00:00:00+09:00'),
      },
    });
  });
});

describe('GET /api/attendances?scheduleId=', () => {
  it('지난 날짜: DROP 뺀 수강생 전원, 기록 없는 수강생은 미확인, 이름·id만', async () => {
    const { data } = await read(
      await GET(send('GET', `/api/attendances?scheduleId=${SCHEDULE_ID}`), ctx),
    );
    expect(data.schedule).toMatchObject({ id: SCHEDULE_ID, cohortName: 'FE 16기' });
    expect(data.rows).toEqual([
      expect.objectContaining({ studentName: '가수강', finalStatus: 'UNCONFIRMED', source: 'QR' }),
      expect.objectContaining({
        studentName: '나수강',
        attendanceId: null,
        finalStatus: 'UNCONFIRMED',
      }),
    ]);
    expect(Object.keys(data.rows[0])).not.toContain('phone');
    expect(Student.find).toHaveBeenCalledWith(
      { cohortId: { $in: [COHORT_ID] }, status: { $ne: 'DROPPED' } },
      { name: 1, cohortId: 1 },
    );
  });

  it('수업이 아니거나 없는 일정은 404', async () => {
    vi.mocked(Schedule.findOne).mockReturnValue(lean(null) as never);
    expect((await GET(send('GET', `/api/attendances?scheduleId=${SCHEDULE_ID}`), ctx)).status).toBe(
      404,
    );
  });
});

describe('GET /api/attendances/unconfirmed', () => {
  it('끝난 수업에서 미확인만: 입실 없음·퇴실 없음 사유', async () => {
    vi.mocked(Schedule.find).mockReturnValue(sorted([pastClass()]) as never);
    const { data } = await read(
      await unconfirmed(send('GET', '/api/attendances/unconfirmed'), ctx),
    );
    expect(data).toEqual([
      expect.objectContaining({
        studentName: '가수강',
        reason: 'NO_CHECK_OUT',
        cohortName: 'FE 16기',
      }),
      expect.objectContaining({ studentName: '나수강', reason: 'NO_CHECK_IN', attendanceId: null }),
    ]);
  });

  it('관리자가 확정한 기록과 정상 퇴실 기록은 빠진다', async () => {
    vi.mocked(Schedule.find).mockReturnValue(sorted([pastClass()]) as never);
    vi.mocked(Attendance.find).mockReturnValue(
      lean([
        record({ checkOutAt: new Date(), exitResult: 'CHECKED_OUT' }),
        record({ studentId: STUDENT_B, checkInAt: null, finalStatus: 'ABSENT', source: 'ADMIN' }),
      ]) as never,
    );
    const { data } = await read(
      await unconfirmed(send('GET', '/api/attendances/unconfirmed'), ctx),
    );
    expect(data).toEqual([]);
  });
});

describe('PUT /api/attendances', () => {
  beforeEach(() => {
    vi.mocked(Student.findOne).mockReturnValue(
      lean({ _id: STUDENT_A, name: '가수강', status: 'ENROLLED' }) as never,
    );
    vi.mocked(Attendance.findOne).mockReturnValue(lean(null) as never);
    vi.mocked(Attendance.findOneAndUpdate).mockReturnValue(
      lean(
        record({ checkInAt: null, entryResult: null, finalStatus: 'EXCUSED', source: 'ADMIN' }),
      ) as never,
    );
  });

  it('지난 날짜의 기록 없는 수강생: 만들고 source ADMIN, history(미확인 → 공결)·감사 로그', async () => {
    const response = await PUT(send('PUT', '/api/attendances', update), ctx);
    expect((await read(response)).data).toMatchObject({ finalStatus: 'EXCUSED', source: 'ADMIN' });
    expect(Attendance.findOneAndUpdate).toHaveBeenCalledWith(
      { scheduleId: SCHEDULE_ID, studentId: STUDENT_A },
      {
        $set: { finalStatus: 'EXCUSED', source: 'ADMIN' },
        $setOnInsert: { cohortId: COHORT_ID },
        $push: {
          history: expect.objectContaining({
            field: 'finalStatus',
            from: 'UNCONFIRMED',
            to: 'EXCUSED',
            by: ADMIN_ID,
            reason: '병가',
          }),
        },
      },
      { upsert: true, new: true },
    );
    expect(recordAudit).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ action: 'ATTENDANCE', summary: '출결 1건 수정 (가수강)' }),
    );
  });

  it('아직 시작하지 않은 수업은 409 CLASS_NOT_STARTED, 저장·감사 로그 없음', async () => {
    vi.mocked(Schedule.findOne).mockReturnValue(
      lean(
        pastClass({ startAt: new Date(Date.now() + DAY), endAt: new Date(Date.now() + 2 * DAY) }),
      ) as never,
    );
    const response = await PUT(send('PUT', '/api/attendances', update), ctx);
    expect((await read(response)).error?.code).toBe('CLASS_NOT_STARTED');
    expect(Attendance.findOneAndUpdate).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('하차한 수강생은 409 STUDENT_DROPPED', async () => {
    vi.mocked(Student.findOne).mockReturnValue(
      lean({ _id: STUDENT_A, name: '가수강', status: 'DROPPED' }) as never,
    );
    const { error } = await read(await PUT(send('PUT', '/api/attendances', update), ctx));
    expect(error).toEqual({ code: 'STUDENT_DROPPED', message: '하차한 수강생입니다.' });
  });

  it.each([
    [
      '휴강한 수업',
      () =>
        vi
          .mocked(Schedule.findOne)
          .mockReturnValue(lean(pastClass({ canceledAt: new Date() })) as never),
    ],
    [
      '그 기수 수강생이 아님',
      () => vi.mocked(Student.findOne).mockReturnValue(lean(null) as never),
    ],
  ])('%s → 404', async (_, arrange) => {
    arrange();
    expect((await PUT(send('PUT', '/api/attendances', update), ctx)).status).toBe(404);
  });

  it('UNCONFIRMED로 바꾸거나 사유가 없으면 400', async () => {
    for (const body of [
      { ...update, finalStatus: 'UNCONFIRMED' },
      { ...update, reason: ' ' },
    ]) {
      expect((await PUT(send('PUT', '/api/attendances', body), ctx)).status).toBe(400);
    }
  });
});
