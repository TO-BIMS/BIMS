// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Application, BoardReport, Cohort, Inquiry, Student } from '@repo/db';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getCohorts } from '@/app/api/dashboard/cohorts/route';
import { GET as getPending } from '@/app/api/dashboard/pending/route';
import { GET as getStudents } from '@/app/api/dashboard/students/route';
import { GET as getSystem } from '@/app/api/dashboard/system/route';
import { GET as getToday } from '@/app/api/dashboard/today/route';
import { GET as getWeek } from '@/app/api/dashboard/week/route';
import { requireAdmin } from '@/lib/auth';
import { listUnconfirmed } from '@/lib/server/attendance';
import { listAuditLogs } from '@/lib/server/audit';
import { buildMonitors, buildTodayCohorts } from '@/lib/server/cohort-detail';

const ID = 'cccccccccccccccccccccccc';
const AT = '2026-12-18T00:00:00.000Z';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
// 신청 관리 권한은 기본값대로 manager에게만 없다
vi.mock('@/lib/server/role-permissions', () => ({
  canAccess: async (role: string, access: string) =>
    access === 'APPLICATIONS' && role !== 'manager',
}));
vi.mock('@/lib/server/attendance', () => ({ listUnconfirmed: vi.fn(async () => []) }));
vi.mock('@/lib/server/audit', () => ({ listAuditLogs: vi.fn() }));
vi.mock('@/lib/server/settings', () => ({
  getOperationSettings: vi.fn(async () => ({
    attendanceRateMin: 80,
    consecutiveAbsenceAlert: 3,
    lateCountAlert: 4,
  })),
}));
vi.mock('@/lib/server/cohort-detail', () => ({
  buildMonitors: vi.fn(),
  buildTodayCohorts: vi.fn(),
  getWeekBlock: vi.fn(async () => ({ from: '2026-12-14', to: '2026-12-20', items: [] })),
  loadAttendance: vi.fn(),
}));
vi.mock('@repo/db', () => {
  const count = () => ({ countDocuments: vi.fn(async () => 0) });
  return {
    connectDB: vi.fn(),
    Application: { ...count(), distinct: vi.fn(async () => []) },
    BoardReport: count(),
    Cohort: { find: vi.fn() },
    Inquiry: count(),
    Student: count(),
  };
});

const call = (handler: typeof getToday) =>
  handler(new Request('http://localhost/api'), { params: Promise.resolve({}) } as never);
const dataOf = async (handler: typeof getToday) =>
  ((await (await call(handler)).json()) as { data: Record<string, unknown> }).data;
type Filter = Record<string, unknown>;
const mockCount = (model: { countDocuments: unknown }, countOf: (filter: Filter) => number) =>
  vi
    .mocked(model.countDocuments as typeof Student.countDocuments)
    .mockImplementation((async (filter: Filter) => countOf(filter)) as never);
const mockRole = (role: string) =>
  vi.mocked(requireAdmin).mockImplementation((async (_headers: Headers, access?: string) => {
    if (access === 'super_admin' && role !== 'super_admin') throw apiErrors.forbidden();
    if (access && role === 'manager') throw apiErrors.forbidden();
    return { session: { user: { id: 'a' } }, role };
  }) as never);

beforeEach(() => {
  vi.clearAllMocks();
  mockRole('admin');
  const result = { sort: () => result, lean: async () => [] };
  vi.mocked(Cohort.find).mockReturnValue(result as never);
});

describe('GET /api/dashboard/today', () => {
  const row = (state: string, total: number, present: number) => ({
    cohortId: ID,
    cohortName: 'FE 16기',
    cohortBadge: 'FE 16',
    courseCode: 'FE',
    state,
    isTeamProject: false,
    startAt: null,
    endAt: null,
    total,
    present,
    late: 1,
    unconfirmed: 0,
    rate: null,
  });

  it('20/22·18/20·24/28 → 합계 62/70, 89%. 수업 전과 수업 없는 기수는 더하지 않는다', async () => {
    vi.mocked(buildTodayCohorts).mockResolvedValue([
      row('IN_CLASS', 22, 20),
      row('ENDED', 20, 18),
      row('IN_CLASS', 28, 24),
      row('BEFORE', 30, 0),
      row('NO_CLASS', 30, 0),
    ] as never);
    const data = await dataOf(getToday);
    expect(data.summary).toEqual({ total: 70, present: 62, late: 3, unconfirmed: 0, rate: 89 });
    expect(data.cohorts).toHaveLength(5);
  });

  it('수업은 시작됐는데 대상이 0명이면 합계는 주고 rate만 null', async () => {
    const empty = { ...row('IN_CLASS', 0, 0), late: 0 };
    vi.mocked(buildTodayCohorts).mockResolvedValue([empty] as never);
    expect((await dataOf(getToday)).summary).toEqual({
      total: 0,
      present: 0,
      late: 0,
      unconfirmed: 0,
      rate: null,
    });
  });

  it('시작된 수업이 없으면 summary는 null이고 기수별 줄은 그대로', async () => {
    vi.mocked(buildTodayCohorts).mockResolvedValue([row('NO_CLASS', 30, 0)] as never);
    expect(await dataOf(getToday)).toMatchObject({
      summary: null,
      cohorts: [{ state: 'NO_CLASS' }],
    });
  });
});

describe('GET /api/dashboard/pending', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-18T00:30:00+09:00'), toFake: ['Date'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('어제·오늘은 KST 날짜로, 24시간이 지난 문의와 글·댓글 신고를 센다', async () => {
    vi.mocked(listUnconfirmed).mockResolvedValue(
      ['2026-12-18', '2026-12-17', '2026-12-17', '2026-12-16'].map((date) => ({ date })) as never,
    );
    mockCount(Inquiry, (filter) => (filter.createdAt ? 2 : 5));
    mockCount(BoardReport, ({ targetType }) => (targetType === 'POST' ? 3 : 1));
    expect(await dataOf(getPending)).toMatchObject({
      unconfirmed: { total: 4, yesterday: 2, today: 1 },
      inquiries: { total: 5, over24h: 2 },
      reports: { total: 4, posts: 3, comments: 1 },
    });
    expect(Inquiry.countDocuments).toHaveBeenCalledWith({
      status: 'OPEN',
      createdAt: { $lte: new Date('2026-12-17T00:30:00+09:00') },
    });
    expect(BoardReport.countDocuments).toHaveBeenCalledWith({
      status: 'PENDING',
      targetType: 'POST',
    });
  });

  it('신청 접수의 기수 이름은 모집 마감이 빠른 순이고 같은 이름은 한 번만', async () => {
    const result = {
      sort: vi.fn(() => result),
      lean: async () => [{ name: 'BE 9기' }, { name: 'FE 17기' }, { name: 'BE 9기' }],
    };
    vi.mocked(Cohort.find).mockReturnValue(result as never);
    mockCount(Application, ({ status, portfolio }) => {
      if (status === 'SUBMITTED') return 7;
      return portfolio ? 1 : 2;
    });
    expect(await dataOf(getPending)).toMatchObject({
      submitted: { total: 7, cohortNames: ['BE 9기', 'FE 17기'] },
      reviewing: { total: 2, withPortfolio: 1 },
    });
    expect(result.sort).toHaveBeenCalledWith({ recruitEndAt: 1, _id: 1 });
  });

  it('manager에게 신청 관련 값은 null이고 신청을 조회하지 않는다', async () => {
    mockRole('manager');
    mockCount(BoardReport, () => 1);
    expect(await dataOf(getPending)).toMatchObject({
      submitted: null,
      reviewing: null,
      reports: { total: 2 },
    });
    expect(Application.countDocuments).not.toHaveBeenCalled();
  });
});

describe('GET /api/dashboard/students', () => {
  it('하차는 DROP_OUT만 세고 하차율은 소수점 첫째 자리', async () => {
    const counts: Record<string, number> = { ENROLLED: 20, ON_LEAVE: 1, COMPLETED: 7 };
    mockCount(Student, (filter) => {
      if (filter.status !== 'DROPPED') return counts[filter.status as string]!;
      return filter['drop.type'] === 'DROP_OUT' ? 2 : 99;
    });
    expect(await dataOf(getStudents)).toEqual({
      enrolled: 20,
      onLeave: 1,
      dropped: 2,
      completed: 7,
      dropoutRate: 6.7,
    });
  });

  it('수강생이 없으면 하차율은 null, manager는 403', async () => {
    mockCount(Student, () => 0);
    expect((await dataOf(getStudents)).dropoutRate).toBeNull();
    mockRole('manager');
    expect((await call(getStudents)).status).toBe(403);
  });
});

describe('GET /api/dashboard/cohorts', () => {
  const monitor = (status: string) => ({
    cohort: {
      id: ID,
      courseCode: 'FE',
      courseName: '프론트엔드',
      number: 16,
      name: 'FE 16기',
      status,
      recruitState: 'CLOSED',
      recruitStartAt: AT,
      recruitEndAt: AT,
      startDate: '2026-11-30',
      endDate: '2027-04-30',
    },
    dday: null,
    risks: null,
    learning: null,
    completion: null,
    enrollment: { confirmed: 1, total: 2 },
    recruitment: {
      received: 1,
      reviewed: 0,
      accepted: 0,
      rejected: 0,
      capacity: 30,
      receivedRate: 3,
      waiting: [],
      waitingCount: 0,
    },
  });

  it('수업 중 카드는 모집·수강 확정 현황이 null, 모집 중 카드는 그대로', async () => {
    vi.mocked(buildMonitors).mockResolvedValue([
      monitor('IN_PROGRESS'),
      monitor('RECRUITING'),
    ] as never);
    expect((await dataOf(getCohorts)).cohorts).toMatchObject([
      { enrollment: null, recruitment: null },
      { enrollment: { confirmed: 1 }, recruitment: { received: 1 } },
    ]);
    expect(Cohort.find).toHaveBeenCalledWith({
      status: 'RECRUITING',
      recruitStartAt: { $lte: expect.any(Date) },
    });
  });

  it('manager에게는 진행 중 기수만 조회한다', async () => {
    mockRole('manager');
    vi.mocked(buildMonitors).mockResolvedValue([]);
    expect((await call(getCohorts)).status).toBe(200);
    expect(vi.mocked(Cohort.find).mock.calls).toEqual([[{ status: 'IN_PROGRESS' }]]);
  });
});

describe('수료일이 지난 기수 (04번 "자동 종료")', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('수료일 당일까지 보이고 다음 날 0시(KST)부터 오늘 수업과 기수 카드에서 빠진다', async () => {
    const saved = [{ status: 'IN_PROGRESS', endDate: new Date('2026-12-24T00:00:00+09:00') }];
    const inProgress = { sort: () => inProgress, lean: async () => saved };
    const recruiting = { sort: () => recruiting, lean: async () => [] };
    vi.mocked(Cohort.find).mockImplementation(
      (filter) =>
        ((filter as unknown as Filter).status === 'IN_PROGRESS' ? inProgress : recruiting) as never,
    );
    vi.mocked(buildTodayCohorts).mockResolvedValue([]);
    vi.mocked(buildMonitors).mockResolvedValue([]);
    const shown = async (now: string) => {
      vi.useFakeTimers({ now: new Date(now), toFake: ['Date'] });
      await call(getToday);
      await call(getCohorts);
      return [
        vi.mocked(buildTodayCohorts).mock.lastCall![0],
        vi.mocked(buildMonitors).mock.lastCall![0],
      ];
    };
    expect(await shown('2026-12-24T23:59:59+09:00')).toEqual([saved, saved]);
    expect(await shown('2026-12-25T00:00:00+09:00')).toEqual([[], []]);
  });
});

describe('권한', () => {
  it('system은 super_admin만, 최신 5건', async () => {
    vi.mocked(listAuditLogs).mockResolvedValue({ data: [] } as never);
    expect((await call(getSystem)).status).toBe(403);
    mockRole('super_admin');
    expect((await call(getSystem)).status).toBe(200);
    expect(listAuditLogs).toHaveBeenCalledWith({ page: 1, limit: 5 });
  });

  it('week는 manager도 200, 로그인하지 않으면 401', async () => {
    mockRole('manager');
    expect((await call(getWeek)).status).toBe(200);
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.unauthenticated());
    for (const handler of [getToday, getPending, getCohorts, getWeek, getStudents, getSystem]) {
      expect((await call(handler)).status).toBe(401);
    }
  });
});
