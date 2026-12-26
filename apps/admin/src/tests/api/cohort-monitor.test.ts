// @vitest-environment node
import { apiErrors } from '@repo/api';
import {
  Application,
  Assignment,
  AssignmentSubmission,
  Attendance,
  Cohort,
  Schedule,
  Student,
  TeamProject,
} from '@repo/db';
import { kstDateToUtc } from '@repo/utils';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getMonitor } from '@/app/api/cohorts/[id]/monitor/route';
import { GET as getStudents } from '@/app/api/cohorts/[id]/students/route';
import { requireAdmin } from '@/lib/auth';
import type { CohortMonitorDetail, CohortStudent } from '@/lib/schema/cohort-detail';
import { buildMonitors } from '@/lib/server/cohort-detail/build-monitors';
import { loadAttendance } from '@/lib/server/cohort-detail/load-attendance';
import { buildTodayCohorts } from '@/lib/server/cohort-detail/today-cohorts';
import { listSchedules } from '@/lib/server/schedules';

const COHORT_ID = 'cccccccccccccccccccccccc';
const COURSE_ID = 'dddddddddddddddddddddddd';
const studentId = (n: number) => n.toString(16).padStart(24, '0');
const at = (value: string) => new Date(`${value}+09:00`);

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
// 신청 관리 권한은 기본값대로 manager에게만 없다
vi.mock('@/lib/server/role-permissions', () => ({
  canAccess: async (role: string, access: string) =>
    access === 'APPLICATIONS' && role !== 'manager',
}));
vi.mock('@/lib/storage', () => ({ publicUrl: (key: string) => key }));
vi.mock('@/lib/server/admin-users', () => ({ findAdminNames: vi.fn() }));
vi.mock('@/lib/server/schedules', () => ({ listSchedules: vi.fn() }));
vi.mock('@/lib/server/settings', () => ({
  getOperationSettings: vi.fn(async () => ({
    attendanceRateMin: 80,
    consecutiveAbsenceAlert: 3,
    lateCountAlert: 4,
  })),
}));
vi.mock('@repo/db', () => {
  const model = () => ({ find: vi.fn(), findById: vi.fn() });
  return {
    connectDB: vi.fn(),
    getCohortBadges: async () => new Map([[COHORT_ID, 'FE 16']]),
    Application: model(),
    Assignment: model(),
    AssignmentSubmission: model(),
    Attendance: model(),
    Cohort: model(),
    Course: {
      find: () => ({
        lean: async () => [
          { _id: 'dddddddddddddddddddddddd', code: 'FE', name: '프론트엔드', slug: 'fe' },
        ],
      }),
    },
    Schedule: model(),
    Student: model(),
    TeamProject: model(),
  };
});

type Row = Record<string, unknown>;
const query = (rows: Row[]) => {
  const result = { sort: () => result, lean: async () => rows };
  return result as never;
};
type Filter = { startAt?: { $gte: Date; $lt: Date }; status?: { $ne: string } };

const cohort = (overrides: Row = {}) => ({
  _id: COHORT_ID,
  courseId: COURSE_ID,
  number: 16,
  name: 'FE 16기',
  capacity: 30,
  status: 'IN_PROGRESS',
  recruitStartAt: at('2026-10-01T00:00:00'),
  recruitEndAt: at('2026-10-31T23:59:00'),
  startDate: kstDateToUtc('2026-11-30'),
  endDate: kstDateToUtc('2027-04-30'),
  ...overrides,
});
const student = (n: number, overrides: Row = {}) => ({
  _id: studentId(n),
  cohortId: COHORT_ID,
  name: `수강생${n}`,
  status: 'ENROLLED',
  userId: null,
  ...overrides,
});
const drop = (droppedAt: string, type = 'DROP_OUT') => ({
  status: 'DROPPED',
  drop: { type, reason: 'x', droppedAt: at(droppedAt) },
});
const classOn = (date: string, start = '09:00', end = '18:00') => ({
  _id: `${date}-${start}`,
  cohortId: COHORT_ID,
  startAt: at(`${date}T${start}:00`),
  endAt: at(`${date}T${end}:00`),
});
const decided = (date: string, n: number, finalStatus: string, overrides: Row = {}) => ({
  scheduleId: date.length > 10 ? date : `${date}-09:00`,
  studentId: studentId(n),
  finalStatus,
  source: 'ADMIN',
  ...overrides,
});

const mockCohort = (value: Row | null) =>
  vi.mocked(Cohort.findById).mockReturnValue({ lean: async () => value } as never);
const mockClasses = (rows: ReturnType<typeof classOn>[]) =>
  vi.mocked(Schedule.find).mockImplementation(((filter: Filter) => {
    const range = filter.startAt;
    return query(
      range ? rows.filter((row) => row.startAt >= range.$gte && row.startAt < range.$lt) : rows,
    );
  }) as never);
const mockStudents = (rows: ReturnType<typeof student>[]) =>
  vi
    .mocked(Student.find)
    .mockImplementation(((filter: Filter) =>
      query(filter.status ? rows.filter((row) => row.status !== 'DROPPED') : rows)) as never);
const mockRows = (model: { find: unknown }, rows: Row[]) =>
  vi.mocked(model.find as typeof Cohort.find).mockReturnValue(query(rows));
const mockRole = (role: string) =>
  vi.mocked(requireAdmin).mockResolvedValue({ session: { user: { id: 'a' } }, role } as never);

const call = (handler: typeof getMonitor, id = COHORT_ID) =>
  handler(new Request('http://localhost/api'), { params: Promise.resolve({ id }) } as never);
const monitor = async () =>
  ((await (await call(getMonitor)).json()) as { data: CohortMonitorDetail }).data;
const students = async () =>
  ((await (await call(getStudents)).json()) as { data: CohortStudent[] }).data;

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ now: at('2026-12-17T14:00:00'), toFake: ['Date'] });
  mockRole('admin');
  mockCohort(cohort());
  mockClasses([]);
  mockStudents([student(1)]);
  for (const model of [Attendance, Application, Assignment, AssignmentSubmission, TeamProject]) {
    mockRows(model, []);
  }
  vi.mocked(listSchedules).mockResolvedValue([]);
});
afterAll(() => {
  vi.useRealTimers();
});

describe('GET /api/cohorts/[id]/monitor (19번)', () => {
  it('없는 기수는 404, 로그인하지 않으면 401', async () => {
    mockCohort(null);
    expect((await call(getMonitor)).status).toBe(404);
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.unauthenticated());
    expect((await call(getMonitor)).status).toBe(401);
  });

  it('정원 30명, 신청 36건 → 접수 36, 검토 24, 합격 15, 수강 확정 9/15, 접수율 120%. 대기는 오래된 순 3건', async () => {
    const statuses = [
      ...Array<string>(12).fill('SUBMITTED'),
      ...Array<string>(3).fill('REVIEWING'),
      ...Array<string>(6).fill('ACCEPTED'),
      ...Array<string>(9).fill('CONFIRMED'),
      ...Array<string>(6).fill('REJECTED'),
    ];
    mockRows(
      Application,
      statuses.map((status, i) => ({
        _id: studentId(i + 100),
        cohortId: COHORT_ID,
        name: `지원자${i}`,
        status,
        createdAt: at('2026-12-14T23:59:00'),
      })),
    );
    const { recruitment, enrollment } = await monitor();
    expect(enrollment).toEqual({ confirmed: 9, total: 15 });
    expect(recruitment).toMatchObject({
      received: 36,
      reviewed: 24,
      accepted: 15,
      rejected: 6,
      capacity: 30,
      receivedRate: 120,
      waitingCount: 15,
    });
    expect(recruitment!.waiting).toHaveLength(3);
    expect(recruitment!.waiting[0]).toMatchObject({ name: '지원자0', waitingDays: 3 });
  });

  it('합격 취소는 검토에만 들어가고 합격과 수강 확정 현황에서 빠진다', async () => {
    mockRows(Application, [
      { _id: studentId(1), cohortId: COHORT_ID, status: 'CANCELED', createdAt: new Date() },
      { _id: studentId(2), cohortId: COHORT_ID, status: 'CONFIRMED', createdAt: new Date() },
    ]);
    const { recruitment, enrollment } = await monitor();
    expect(recruitment).toMatchObject({ received: 2, reviewed: 2, accepted: 1, rejected: 0 });
    expect(enrollment).toEqual({ confirmed: 1, total: 1 });
  });

  it('신청 관리 권한이 없으면 recruitment는 null이고 수강 확정 현황은 보인다', async () => {
    mockRole('manager');
    mockRows(Application, [
      { _id: studentId(1), cohortId: COHORT_ID, status: 'ACCEPTED', createdAt: new Date() },
      { _id: studentId(2), cohortId: COHORT_ID, status: 'CONFIRMED', createdAt: new Date() },
    ]);
    const { recruitment, enrollment } = await monitor();
    expect(recruitment).toBeNull();
    expect(enrollment).toEqual({ confirmed: 1, total: 2 });
  });

  it('수업 100일 중 18일이 끝났으면 진도율 18%', async () => {
    const first = kstDateToUtc('2026-11-30').getTime();
    mockClasses(
      Array.from({ length: 100 }, (_, i) =>
        classOn(new Date(first + i * 86_400_000 + 32_400_000).toISOString().slice(0, 10)),
      ),
    );
    vi.setSystemTime(at('2026-12-17T18:00:00'));
    expect((await monitor()).learning!.progressRate).toBe(18);
    vi.setSystemTime(at('2026-12-17T17:59:00'));
    expect((await monitor()).learning!.progressRate).toBe(17);
    expect(Schedule.find).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'CLASS', canceledAt: null }),
      expect.anything(),
    );
  });

  it('수강생 28명, 마감 지난 과제 2개, 제출 54건 → 96%, 미제출 2. 하차한 수강생의 제출은 뺀다', async () => {
    const active = Array.from({ length: 28 }, (_, i) => student(i + 1));
    mockStudents([...active, student(99, { status: 'DROPPED' })]);
    mockRows(Assignment, [
      { _id: 'a1', cohortId: COHORT_ID },
      { _id: 'a2', cohortId: COHORT_ID },
    ]);
    mockRows(
      AssignmentSubmission,
      [...active, ...active.slice(2), { _id: studentId(99) }].map(({ _id }) => ({
        cohortId: COHORT_ID,
        studentId: _id,
      })),
    );
    expect((await monitor()).learning).toMatchObject({
      assignmentSubmitRate: 96,
      missingAssignments: 2,
    });
    expect(Assignment.find).toHaveBeenCalledWith(
      expect.objectContaining({ dueAt: { $lt: new Date() } }),
      expect.anything(),
    );
  });

  it('프로젝트 진척은 가장 높은 차수의 팀 평균, 과제·팀이 없으면 null', async () => {
    expect((await monitor()).learning).toEqual({
      progressRate: null,
      attendanceRate: null,
      projectProgress: null,
      assignmentSubmitRate: null,
      missingAssignments: null,
    });
    mockRows(TeamProject, [
      { cohortId: COHORT_ID, round: 2, teams: [{ progress: 30 }, { progress: 45 }] },
      { cohortId: COHORT_ID, round: 1, teams: [{ progress: 100 }] },
    ]);
    expect((await monitor()).learning!.projectProgress).toBe(38);
  });

  it('월별·누적 출석률은 어제까지, 수강생별 반올림 값의 평균이고 수업이 없는 달은 null', async () => {
    mockCohort(cohort({ startDate: kstDateToUtc('2026-10-01') }));
    mockClasses(
      ['2026-10-01', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'].map((date) =>
        classOn(date),
      ),
    );
    mockStudents([student(1), student(2), student(3, drop('2026-11-01T10:00:00', 'PRE_START'))]);
    mockRows(Attendance, [
      decided('2026-10-01', 1, 'PRESENT'),
      decided('2026-10-01', 2, 'PRESENT'),
      decided('2026-12-14', 1, 'PRESENT'),
      decided('2026-12-15', 1, 'PRESENT'),
      decided('2026-12-16', 1, 'PRESENT'),
      decided('2026-12-14', 2, 'PRESENT'),
    ]);
    const data = await monitor();
    expect(data.monthlyAttendance).toEqual([
      { month: '2026-10', rate: 100 },
      { month: '2026-11', rate: null },
      { month: '2026-12', rate: 66.7 }, // 100, 33.3 → 66.65
    ]);
    expect(data.learning!.attendanceRate).toBe(75);
    expect(data.completion).toEqual({ met: 1, total: 2, completed: 0 });
    expect(data.risks).toEqual([
      {
        studentId: studentId(2),
        name: '수강생2',
        attendanceRate: 50,
        consecutiveAbsences: 2,
        lateCount: 0,
        reasons: ['LOW_RATE'],
      },
    ]);
  });

  it('하차한 수강생: 하차 전 출결만 평균에 들어가고, 끝난 달의 출석률은 하차해도 그대로', async () => {
    mockCohort(cohort({ startDate: kstDateToUtc('2026-11-01') }));
    mockClasses([
      classOn('2026-11-30'),
      classOn('2026-12-14'),
      classOn('2026-12-15'),
      classOn('2026-12-16'),
    ]);
    mockRows(Attendance, [
      decided('2026-11-30', 1, 'PRESENT'),
      decided('2026-12-14', 1, 'PRESENT'),
      decided('2026-12-15', 1, 'PRESENT'),
      decided('2026-12-16', 1, 'PRESENT'),
      decided('2026-12-14', 2, 'PRESENT'),
    ]);
    mockStudents([student(1), student(2)]);
    const before = await monitor();
    expect(before.monthlyAttendance).toEqual([
      { month: '2026-11', rate: 50 },
      { month: '2026-12', rate: 66.7 },
    ]);
    expect(before.completion).toEqual({ met: 1, total: 2, completed: 0 });

    mockStudents([student(1), student(2, drop('2026-12-14T17:00:00'))]);
    const after = await monitor();
    expect(after.monthlyAttendance).toEqual([
      { month: '2026-11', rate: 50 },
      { month: '2026-12', rate: 100 },
    ]);
    expect(after.learning!.attendanceRate).toBe(75); // 100, 50
    expect(after.risks).toEqual([]);
    expect(after.completion).toEqual({ met: 1, total: 1, completed: 0 });
  });

  it('당일 출결: 확정값이 먼저, 조퇴 확정은 입실 결과로, 결석 확정은 세지 않는다', async () => {
    mockStudents([1, 2, 3, 4, 5, 6, 7].map((n) => student(n)));
    mockClasses([classOn('2026-12-17')]);
    const scan = (n: number, entryResult: string) =>
      decided('2026-12-17', n, entryResult, {
        source: 'QR',
        entryResult,
        checkInAt: at('2026-12-17T09:00:00'),
      });
    mockRows(Attendance, [
      scan(1, 'PRESENT'),
      { ...scan(2, 'LATE'), finalStatus: 'EXCUSED', source: 'ADMIN' },
      { ...scan(3, 'LATE'), finalStatus: 'EARLY_LEAVE', source: 'ADMIN' },
      decided('2026-12-17', 4, 'EARLY_LEAVE'),
      decided('2026-12-17', 5, 'ABSENT'),
      scan(6, 'LATE'),
    ]);
    expect((await monitor()).today).toMatchObject({
      state: 'IN_CLASS',
      total: 7,
      present: 3,
      late: 2,
      unconfirmed: 1,
      rate: 43,
    });
  });

  it('당일 출결: 수업 전은 rate null, 수업이 없으면 모두 0, 여러 수업이면 가까운 것', async () => {
    expect((await monitor()).today).toMatchObject({
      state: 'NO_CLASS',
      total: 1,
      unconfirmed: 0,
      rate: null,
      startAt: null,
    });
    mockClasses([classOn('2026-12-17', '09:00', '12:00'), classOn('2026-12-17', '15:00', '18:00')]);
    expect((await monitor()).today).toMatchObject({
      state: 'BEFORE',
      unconfirmed: 1,
      rate: null,
      startAt: '2026-12-17T06:00:00.000Z',
    });
    vi.setSystemTime(at('2026-12-17T12:30:00'));
    expect((await monitor()).today).toMatchObject({ state: 'ENDED', rate: 0 });
  });

  it('이번 주 일정은 월~일, 이 기수와 전체 일정만. 연차·병가와 다른 기수는 뺀다', async () => {
    const item = (type: string, title: string, cohortId: string | null, day = '2026-12-17') => ({
      type,
      title,
      cohortId,
      cohortName: null,
      cohortBadge: null,
      canceledAt: null,
      startAt: kstDateToUtc(day).toISOString(),
    });
    vi.mocked(listSchedules).mockResolvedValue([
      item('SPECIAL', '지난주부터 행사', null, '2026-12-10'),
      item('TEAM_PROJECT', 'FE 16기 2차 팀 프로젝트 시작', COHORT_ID),
      item('LEAVE', '연차', null),
      item('RECRUIT', 'AI 3기 모집 마감', COURSE_ID),
    ] as never);
    const { week } = await monitor();
    expect(listSchedules).toHaveBeenCalledWith({ from: '2026-12-14', to: '2026-12-20' });
    expect(week!.map(({ date, title }) => [date, title])).toEqual([
      ['2026-12-14', '지난주부터 행사'],
      ['2026-12-17', 'FE 16기 2차 팀 프로젝트 시작'],
    ]);
    vi.setSystemTime(at('2026-12-20T23:59:00')); // 일요일도 같은 주
    await monitor();
    expect(listSchedules).toHaveBeenLastCalledWith({ from: '2026-12-14', to: '2026-12-20' });
  });

  it('직접 휴강한 수업은 canceledAt을 넘기고, 수업이 아니면 null', async () => {
    const canceledAt = '2026-12-15T01:00:00.000Z';
    const item = {
      title: '일정',
      cohortId: null,
      cohortName: null,
      cohortBadge: null,
      startAt: canceledAt,
    };
    vi.mocked(listSchedules).mockResolvedValue([
      { ...item, type: 'CLASS', canceledAt },
      { ...item, type: 'SPECIAL', canceledAt },
    ] as never);
    expect((await monitor()).week!.map((row) => row.canceledAt)).toEqual([canceledAt, null]);
  });

  it('위험 신호는 출석률 미달·연속 결석이 먼저, 그다음 출석률이 낮은 순', async () => {
    const dates = Array.from({ length: 20 }, (_, i) => new Date(Date.UTC(2026, 10, 27 + i))).map(
      (date) => date.toISOString().slice(0, 10),
    );
    mockClasses(dates.map((date) => classOn(date)));
    mockStudents([student(1), student(2), student(3)]);
    // 1: 지각 4번과 떨어진 결석 3번, 2: 최근 연속 결석 3번, 3: 결석 15번
    const lateStatus = (i: number) => {
      if (i < 4) return 'LATE';
      return [6, 8, 10].includes(i) ? 'ABSENT' : 'PRESENT';
    };
    mockRows(
      Attendance,
      dates.flatMap((date, i) => [
        decided(date, 1, lateStatus(i)),
        decided(date, 2, i < 17 ? 'PRESENT' : 'ABSENT'),
        decided(date, 3, i < 5 ? 'PRESENT' : 'ABSENT'),
      ]),
    );
    const risks = (await monitor()).risks!;
    expect(risks.map(({ name }) => name)).toEqual(['수강생3', '수강생2', '수강생1']);
    expect(risks[1]!.reasons).toEqual(['CONSECUTIVE_ABSENCE']);
    expect(risks[2]!.reasons).toEqual(['LATE_COUNT']);
    // 출석률만 보면 수강생1이 먼저다
    expect(risks[1]!.attendanceRate).toBeGreaterThan(risks[2]!.attendanceRate!);
  });

  it('상태마다 해당하지 않는 항목은 null이고 D-day 기준이 바뀐다', async () => {
    const recruiting = {
      status: 'RECRUITING',
      recruitEndAt: at('2026-12-20T23:59:00'),
      startDate: kstDateToUtc('2027-01-04'),
    };
    mockCohort(cohort(recruiting));
    expect(await monitor()).toMatchObject({
      dday: { kind: 'RECRUIT_END', date: '2026-12-20', days: 3 },
      today: null,
      monthlyAttendance: null,
      risks: null,
      learning: null,
      completion: null,
      enrollment: { confirmed: 0, total: 0 },
      week: [],
    });
    mockCohort(cohort({ ...recruiting, recruitEndAt: at('2026-12-16T23:59:00') }));
    expect((await monitor()).dday).toEqual({ kind: 'START', date: '2027-01-04', days: 18 });

    mockCohort(cohort({ status: 'ENDED', endDate: kstDateToUtc('2026-12-10') }));
    const ended = await monitor();
    expect(ended).toMatchObject({
      dday: null,
      today: null,
      week: null,
      risks: null,
      enrollment: null,
    });
    expect(ended.learning).not.toBeNull();
    expect(ended.recruitment).not.toBeNull();
    expect(ended.monthlyAttendance!.map(({ month }) => month)).toEqual(['2026-11', '2026-12']);

    // 저장된 상태가 진행이어도 수료일이 지났으면 종료와 같다 (04번 "자동 종료")
    mockCohort(cohort({ status: 'IN_PROGRESS', endDate: kstDateToUtc('2026-12-10') }));
    expect(await monitor()).toEqual(ended);
  });
});

describe('여러 기수를 한 번에 계산 (15번 대시보드와 공용)', () => {
  it('수강생·수업·과제·팀·신청이 기수끼리 섞이지 않는다', async () => {
    const other = { cohortId: 'eeeeeeeeeeeeeeeeeeeeeeee' };
    const now = new Date();
    const cohorts = [cohort(), cohort({ _id: other.cohortId, name: 'BE 9기' })] as never;
    mockStudents([student(1), student(2, other), student(3, other)]);
    mockClasses([
      classOn('2026-12-16'),
      { ...classOn('2026-12-15'), ...other },
      { ...classOn('2026-12-17'), ...other },
    ]);
    mockRows(Attendance, [decided('2026-12-16', 1, 'PRESENT'), decided('2026-12-17', 2, 'LATE')]);
    mockRows(Assignment, [{ _id: 'a1', cohortId: COHORT_ID }]);
    mockRows(AssignmentSubmission, [{ cohortId: COHORT_ID, studentId: studentId(1) }]);
    mockRows(TeamProject, [{ ...other, round: 1, teams: [{ progress: 40 }] }]);
    mockRows(Application, [
      { _id: studentId(9), ...other, name: '지원자', status: 'SUBMITTED', createdAt: now },
    ]);

    const settings = { attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 };
    const [first, second] = await buildMonitors(cohorts, await loadAttendance(cohorts, now), {
      canViewApplications: true,
      settings,
      now,
    });
    expect(first).toMatchObject({
      learning: { attendanceRate: 100, assignmentSubmitRate: 100, projectProgress: null },
      completion: { met: 1, total: 1 },
      recruitment: { received: 0 },
    });
    expect(second).toMatchObject({
      learning: { attendanceRate: 0, assignmentSubmitRate: null, projectProgress: 40 },
      completion: { met: 0, total: 2 },
      recruitment: { received: 1 },
    });
    expect(await buildTodayCohorts(cohorts, now)).toMatchObject([
      { cohortBadge: 'FE 16', state: 'NO_CLASS', total: 1, isTeamProject: false },
      { state: 'IN_CLASS', total: 2, late: 1, unconfirmed: 1, isTeamProject: true },
    ]);
    // 시작일과 종료일 당일도 팀 프로젝트 기간이다
    const today = kstDateToUtc('2026-12-17');
    expect(TeamProject.find).toHaveBeenLastCalledWith(
      expect.objectContaining({ startDate: { $lte: today }, endDate: { $gte: today } }),
      expect.anything(),
    );
  });
});

describe('GET /api/cohorts/[id]/students (19번)', () => {
  beforeEach(() => {
    mockClasses(['2026-12-14', '2026-12-15', '2026-12-16'].map((date) => classOn(date)));
    mockStudents([
      student(1, { userId: 'u', email: 'a@example.com', phone: '01012341234' }),
      student(2, drop('2026-12-15T13:00:00')),
      student(3, drop('2026-12-15T13:00:00', 'PRE_START')),
    ]);
    mockRows(Attendance, [
      decided('2026-12-14', 1, 'LATE'),
      decided('2026-12-14', 2, 'LATE'),
      decided('2026-12-15', 1, 'PRESENT'),
    ]);
  });

  it('하차한 수강생은 하차 전 수업까지, 개강 전 취소는 null·0. 이메일·전화번호가 없다', async () => {
    expect(await students()).toEqual([
      {
        id: studentId(1),
        name: '수강생1',
        status: 'ENROLLED',
        attendanceRate: 66.7,
        lateCount: 1,
        isRisk: true,
      },
      {
        id: studentId(2),
        name: '수강생2',
        status: 'DROPPED',
        attendanceRate: 50, // 12-14 지각, 12-15 미확인
        lateCount: 1,
        isRisk: false,
      },
      {
        id: studentId(3),
        name: '수강생3',
        status: 'DROPPED',
        attendanceRate: null,
        lateCount: 0,
        isRisk: false,
      },
    ]);
  });

  it('하차한 날은 하차 전에 시작한 수업만 세고, 뒤에 수업이 늘어도 값이 그대로', async () => {
    const until = [
      classOn('2026-12-14'),
      classOn('2026-12-15'),
      classOn('2026-12-16', '09:00', '12:00'),
    ];
    mockStudents([student(1, drop('2026-12-16T13:00:00'))]);
    mockRows(Attendance, [
      decided('2026-12-14', 1, 'LATE'),
      decided('2026-12-15', 1, 'LATE'),
      decided('2026-12-16', 1, 'PRESENT'),
    ]);
    mockClasses(until);
    const before = await students();
    expect(before[0]).toMatchObject({ attendanceRate: 100, lateCount: 2 });
    mockClasses([...until, classOn('2026-12-16', '13:00', '18:00'), classOn('2026-12-17')]);
    vi.setSystemTime(at('2026-12-20T10:00:00'));
    expect(await students()).toEqual(before);
    // 복귀하면 drop 기록이 남아 있어도 전체 기간을 센다
    mockStudents([student(1, { ...drop('2026-12-16T13:00:00'), status: 'ENROLLED' })]);
    expect((await students())[0]).toMatchObject({ attendanceRate: 60, lateCount: 2 });
  });

  it('종료 기수는 기준에 못 미쳐도 isRisk가 false', async () => {
    mockCohort(cohort({ status: 'ENDED' }));
    expect((await students())[0]).toMatchObject({ attendanceRate: 66.7, isRisk: false });
    mockCohort(cohort({ endDate: kstDateToUtc('2026-12-16') }));
    expect((await students())[0]).toMatchObject({ attendanceRate: 66.7, isRisk: false });
  });
});
