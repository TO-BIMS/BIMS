// @vitest-environment node
import { Attendance, CohortQr, countRateLimit, Schedule, Student } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '@/app/api/qr/me/route';
import { POST } from '@/app/api/qr/scan/route';
import { requireMember } from '@/lib/auth';

const ME = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const COHORT_ID = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const STUDENT_ID = 'cccccccccccccccccccccccc';
const SCHEDULE_ID = 'dddddddddddddddddddddddd';
const TOKEN = 'qr-token';
const HOUR = 60 * 60 * 1000;

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireMember: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  countRateLimit: vi.fn(),
  Attendance: { findOne: vi.fn(), create: vi.fn(), updateOne: vi.fn() },
  Cohort: { findById: vi.fn(() => lean({ name: 'FE 16기' })) },
  CohortQr: { findOne: vi.fn(), findOneAndUpdate: vi.fn() },
  Schedule: { find: vi.fn() },
  Student: { find: vi.fn(), findOne: vi.fn() },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const read = async (response: Response) =>
  (await response.json()) as {
    data?: Record<string, unknown>;
    error?: { code: string; retryAfterSec?: number };
  };
const scan = (body: unknown = { payload: `https://qr.bims.kr/?t=${TOKEN}` }) =>
  POST(
    new Request('http://localhost:3002/api/qr/scan', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({}) },
  );
/** 지금 진행 중인 수업 (startAt 1시간 전 ~ endAt 1시간 뒤) */
const runningClass = () => ({
  _id: SCHEDULE_ID,
  title: '정규 수업',
  startAt: new Date(Date.now() - HOUR),
  endAt: new Date(Date.now() + HOUR),
});
const mockAttendance = (record: unknown) =>
  vi.mocked(Attendance.findOne).mockReturnValue(lean(record) as never);

beforeEach(() => {
  vi.clearAllMocks();
  delete process.env.QR_BASE_URL;
  vi.mocked(requireMember).mockResolvedValue({ user: { id: ME } } as never);
  vi.mocked(countRateLimit).mockResolvedValue({ count: 1, windowStart: new Date() } as never);
  vi.mocked(CohortQr.findOne).mockReturnValue(lean({ cohortId: COHORT_ID, token: TOKEN }) as never);
  vi.mocked(CohortQr.findOneAndUpdate).mockReturnValue(lean({ token: TOKEN }) as never);
  vi.mocked(Student.findOne).mockReturnValue(lean({ _id: STUDENT_ID }) as never);
  vi.mocked(Schedule.find).mockReturnValue(lean([runningClass()]) as never);
  vi.mocked(Attendance.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
  mockAttendance(null);
});

describe('POST /api/qr/scan', () => {
  it('첫 스캔(수업 시작 후)은 지각으로 입실 기록, source QR', async () => {
    const { data } = await read(await scan());
    expect(data).toMatchObject({ cohortName: 'FE 16기', result: 'LATE', entryResult: 'LATE' });
    expect(Attendance.create).toHaveBeenCalledWith(
      expect.objectContaining({ entryResult: 'LATE', finalStatus: 'LATE', source: 'QR' }),
    );
  });

  it('두 번째 스캔(종료 전)은 조퇴, 입실 결과도 돌려준다', async () => {
    const checkInAt = new Date(Date.now() - HOUR / 2);
    mockAttendance({ _id: 'att', checkInAt, entryResult: 'PRESENT', source: 'QR' });
    const { data } = await read(await scan());
    expect(data).toMatchObject({
      result: 'EARLY_LEAVE',
      checkInAt: checkInAt.toISOString(),
      entryResult: 'PRESENT',
    });
    expect(Attendance.updateOne).toHaveBeenCalledWith(
      { _id: 'att', checkOutAt: null },
      { $set: expect.objectContaining({ exitResult: 'EARLY_LEAVE', finalStatus: 'EARLY_LEAVE' }) },
    );
  });

  it('세 번째 스캔은 409 ATTENDANCE_DONE', async () => {
    mockAttendance({ _id: 'att', checkInAt: new Date(), checkOutAt: new Date() });
    const response = await scan();
    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('ATTENDANCE_DONE');
  });

  it('관리자가 확정한 기록은 입실 시각만 남기고 확정값·출처를 바꾸지 않는다', async () => {
    mockAttendance({ _id: 'att', checkInAt: null, finalStatus: 'EXCUSED', source: 'ADMIN' });
    await scan();
    expect(Attendance.updateOne).toHaveBeenCalledWith(
      { _id: 'att', checkInAt: null },
      { $set: { checkInAt: expect.any(Date), entryResult: 'LATE' } },
    );
  });

  it('동시 스캔에 밀리면 다시 판정한다(먼저 들어간 입실 뒤의 퇴실)', async () => {
    vi.mocked(Attendance.findOne)
      .mockReturnValueOnce(lean(null) as never)
      .mockReturnValueOnce(
        lean({ _id: 'att', checkInAt: new Date(), entryResult: 'LATE', source: 'QR' }) as never,
      );
    vi.mocked(Attendance.create).mockRejectedValue({ code: 11000 });
    expect((await read(await scan())).data?.result).toBe('EARLY_LEAVE');
  });

  it('시각 같은 다른 필드를 보내면 400, 아무것도 세지 않는다', async () => {
    const response = await scan({ payload: 'x', now: '2026-12-17T00:00:00.000Z' });
    expect(response.status).toBe(400);
    expect(countRateLimit).not.toHaveBeenCalled();
  });

  it('1분 11번째 요청은 429 RATE_LIMITED', async () => {
    vi.mocked(countRateLimit).mockResolvedValue({ count: 11, windowStart: new Date() } as never);
    const response = await scan();
    expect(response.status).toBe(429);
    expect(countRateLimit).toHaveBeenCalledWith(`QR_SCAN:${ME}`, 60_000, expect.any(Date));
  });

  it.each([
    ['URL이 아닌 값', 'not-a-url'],
    ['t가 없는 주소', 'https://qr.bims.kr/'],
  ])('%s → 410 INVALID_QR', async (_, payload) => {
    const response = await scan({ payload });
    expect(response.status).toBe(410);
    expect(CohortQr.findOne).not.toHaveBeenCalled();
  });

  it('없거나 바뀐 토큰은 410', async () => {
    vi.mocked(CohortQr.findOne).mockReturnValue(lean(null) as never);
    expect((await read(await scan())).error?.code).toBe('INVALID_QR');
  });

  it('그 기수 수강생이 아니면(DROP 포함) 403', async () => {
    vi.mocked(Student.findOne).mockReturnValue(lean(null) as never);
    expect((await read(await scan())).error?.code).toBe('NOT_COHORT_STUDENT');
    expect(Student.findOne).toHaveBeenCalledWith(
      { cohortId: COHORT_ID, userId: ME, status: { $ne: 'DROPPED' } },
      { _id: 1 },
    );
  });

  it('오늘 수업이 없으면 409 NO_CLASS_TODAY', async () => {
    vi.mocked(Schedule.find).mockReturnValue(lean([]) as never);
    expect((await read(await scan())).error?.code).toBe('NO_CLASS_TODAY');
  });

  it('하루 수업이 여럿이면 진행 중인 수업을 고른다', async () => {
    const later = { ...runningClass(), _id: 'eeeeeeeeeeeeeeeeeeeeeeee' };
    later.startAt = new Date(Date.now() + HOUR / 2);
    later.endAt = new Date(Date.now() + 3 * HOUR);
    vi.mocked(Schedule.find).mockReturnValue(lean([later, runningClass()]) as never);
    await scan();
    expect(Attendance.create).toHaveBeenCalledWith(
      expect.objectContaining({ scheduleId: SCHEDULE_ID }),
    );
  });
});

describe('GET /api/qr/me', () => {
  const get = async () =>
    read(
      await GET(new Request('http://localhost:3002/api/qr/me'), { params: Promise.resolve({}) }),
    );

  it('연동된 수강생이 없으면 NOT_STUDENT', async () => {
    vi.mocked(Student.find).mockReturnValue(lean([]) as never);
    expect((await get()).data).toMatchObject({ state: 'NOT_STUDENT', cohorts: [] });
    expect(Student.find).toHaveBeenCalledWith(
      { userId: ME, status: { $ne: 'DROPPED' } },
      { cohortId: 1 },
    );
  });

  it('QR·오늘 수업·내 출결. QR_BASE_URL이 없으면 요청 주소로 만든다', async () => {
    vi.mocked(Student.find).mockReturnValue(
      lean([{ _id: STUDENT_ID, cohortId: COHORT_ID }]) as never,
    );
    mockAttendance({ checkInAt: new Date(), entryResult: 'PRESENT' });
    const { data } = await get();
    expect(data?.state).toBe('ACTIVE');
    expect(data?.cohorts).toEqual([
      expect.objectContaining({
        cohortName: 'FE 16기',
        qrPayload: `http://localhost:3002/?t=${TOKEN}`,
        today: expect.objectContaining({ scheduleId: SCHEDULE_ID }),
        myAttendance: expect.objectContaining({ entryResult: 'PRESENT', checkOutAt: null }),
      }),
    ]);
  });

  it('QR_BASE_URL이 있으면 그 주소를 쓴다', async () => {
    process.env.QR_BASE_URL = 'https://qr.bims.kr';
    vi.mocked(Student.find).mockReturnValue(
      lean([{ _id: STUDENT_ID, cohortId: COHORT_ID }]) as never,
    );
    const { data } = await get();
    expect((data?.cohorts as { qrPayload: string }[])[0]?.qrPayload).toBe(
      `https://qr.bims.kr/?t=${TOKEN}`,
    );
  });
});
