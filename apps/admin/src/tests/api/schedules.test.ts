// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Attendance, Cohort, getMongoDb, Schedule, TeamProject } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, PATCH } from '@/app/api/schedules/[id]/route';
import { GET, POST } from '@/app/api/schedules/route';
import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';
import { getWeekBlock } from '@/lib/server/cohort-detail/week-block';

const ID = '0123456789abcdef01234567';
const COHORT_ID = 'cccccccccccccccccccccccc';
const ADMIN_ID = 'dddddddddddddddddddddddd';
const RECURRENCE_ID = 'eeeeeeeeeeeeeeeeeeeeeeee';

const countDocuments = vi.fn();

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['dddddddddddddddddddddddd', '데모 관리자']])),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(async () => ({
    Types: {
      ObjectId: class {
        toString = () => 'eeeeeeeeeeeeeeeeeeeeeeee';
      },
    },
  })),
  getCohortBadges: vi.fn(async () => new Map([[COHORT_ID, 'FE 16']])),
  getMongoDb: vi.fn(),
  toObjectId: (id: string) => id,
  Attendance: { exists: vi.fn() },
  Cohort: { find: vi.fn(), exists: vi.fn() },
  TeamProject: { find: vi.fn() },
  Schedule: {
    find: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    insertMany: vi.fn(),
    bulkWrite: vi.fn(),
    deleteMany: vi.fn(),
  },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const KST = (date: string, time = '00:00') => new Date(`${date}T${time}:00+09:00`);
const noParams = { params: Promise.resolve({}) };
const ctx = { params: Promise.resolve({ id: ID }) };
const send = (method: string, url: string, data?: unknown) =>
  new Request(`http://localhost${url}`, {
    method,
    body: data === undefined ? undefined : JSON.stringify(data),
  });
const read = async (response: Response) =>
  (await response.json()) as {
    data?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
    error?: { code: string; fields?: Record<string, string> };
  };

const cohort = {
  _id: COHORT_ID,
  name: 'FE 16기',
  recruitStartAt: KST('2026-11-02', '10:00'),
  recruitEndAt: KST('2026-12-04', '18:00'),
  startDate: KST('2026-12-07'),
  endDate: KST('2027-06-04'),
};
const schedule = (overrides: Record<string, unknown> = {}) => ({
  _id: ID,
  cohortId: COHORT_ID,
  type: 'CLASS',
  title: 'FE 16기 정규 수업',
  startAt: KST('2026-12-21', '09:00'),
  endAt: KST('2026-12-21', '18:00'),
  source: 'AUTO',
  recurrenceId: RECURRENCE_ID,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN_ID } },
    role: 'admin',
  } as never);
  vi.mocked(getMongoDb).mockReturnValue({ collection: () => ({ countDocuments }) } as never);
  vi.mocked(Cohort.find).mockReturnValue(lean([cohort]) as never);
  vi.mocked(Cohort.exists).mockResolvedValue({ _id: COHORT_ID } as never);
  vi.mocked(TeamProject.find).mockReturnValue(
    lean([
      { cohortId: COHORT_ID, round: 2, startDate: KST('2026-12-14'), endDate: KST('2027-01-08') },
    ]) as never,
  );
  countDocuments.mockResolvedValue(1);
});

describe('GET /api/schedules', () => {
  const titles = async (query: string) => {
    const body = await read(await GET(send('GET', `/api/schedules?${query}`), noParams));
    return (body.data as { title: string; id: string | null }[]).map((item) => item.title);
  };

  it('cohortBadge는 기수 이름과 상관없이 "FE 16", 전체 일정과 공휴일은 null', async () => {
    vi.mocked(Cohort.find).mockReturnValue(lean([{ ...cohort, name: 'FE 16기 (정규)' }]) as never);
    vi.mocked(Schedule.find).mockReturnValue(
      lean([
        schedule({ canceledAt: new Date(), title: '직접 휴강' }),
        schedule({ type: 'SPECIAL', cohortId: null, title: '설명회' }),
      ]) as never,
    );

    const url = '/api/schedules?from=2026-12-01&to=2026-12-31';
    const body = await read(await GET(send('GET', url), noParams));
    const items = body.data as { title: string; cohortBadge: string | null }[];

    expect(Object.fromEntries(items.map((item) => [item.title, item.cohortBadge]))).toEqual({
      'FE 16기 (정규) 모집 마감': 'FE 16',
      'FE 16기 (정규) 개강': 'FE 16',
      'FE 16기 (정규) 2차 팀 프로젝트 시작': 'FE 16',
      '직접 휴강': 'FE 16',
      설명회: null,
      성탄절: null,
    });
  });

  it('주요 일정: 일반 수업 없음, 직접 휴강만, 공휴일 휴강 대신 "성탄절" 하나, 기간은 시작·종료일만', async () => {
    vi.mocked(Schedule.find).mockReturnValue(
      lean([
        schedule({ _id: '1'.repeat(24), canceledAt: new Date(), title: '직접 휴강' }),
        schedule({
          _id: '2'.repeat(24),
          startAt: KST('2026-12-25', '09:00'),
          canceledAt: new Date(),
        }),
        schedule({
          _id: '3'.repeat(24),
          type: 'SPECIAL',
          cohortId: null,
          title: '설명회',
          source: 'MANUAL',
        }),
      ]) as never,
    );

    const result = await titles('from=2026-12-01&to=2026-12-31');

    expect(Schedule.find).toHaveBeenCalledWith(
      expect.objectContaining({ $or: [{ type: { $ne: 'CLASS' } }, { canceledAt: { $ne: null } }] }),
    );
    expect(result).toEqual([
      'FE 16기 모집 마감',
      'FE 16기 개강',
      'FE 16기 2차 팀 프로젝트 시작',
      '직접 휴강',
      '설명회',
      '성탄절',
    ]);
  });

  it('주말 공휴일은 주요 일정에 없다 (2027-08-15 일요일, 대체공휴일 16일만)', async () => {
    vi.mocked(Schedule.find).mockReturnValue(lean([]) as never);
    vi.mocked(Cohort.find).mockReturnValue(lean([]) as never);
    expect(await titles('from=2027-08-14&to=2027-08-16')).toEqual(['광복절 대체공휴일']);
  });

  it('기수 캘린더: 그 기수의 일정 전부, 개강·수료 없음, 제목에 기수 이름 없음', async () => {
    vi.mocked(Schedule.find).mockReturnValue(lean([schedule()]) as never);

    const result = await titles(`cohortId=${COHORT_ID}&from=2026-12-01&to=2026-12-31`);

    expect(Schedule.find).toHaveBeenCalledWith(expect.objectContaining({ cohortId: COHORT_ID }));
    expect(result).toEqual(['모집 마감', '2차 팀 프로젝트 시작', 'FE 16기 정규 수업']);
  });

  it('연차·병가의 제목은 관리자 이름이다. 예전에 저장된 제목은 쓰지 않는다 (대시보드도 같다)', async () => {
    const leave = { type: 'LEAVE', cohortId: null, adminUserId: ADMIN_ID, source: 'MANUAL' };
    vi.mocked(Schedule.find).mockReturnValue(
      lean([
        schedule({ ...leave, title: undefined }),
        schedule({ ...leave, _id: '1'.repeat(24), title: '연차' }),
      ]) as never,
    );
    vi.mocked(Cohort.find).mockReturnValue(lean([]) as never);

    expect(await titles('from=2026-12-21&to=2026-12-21')).toEqual(['데모 관리자', '데모 관리자']);
    const week = await getWeekBlock(KST('2026-12-21', '12:00'));
    expect(week.items.filter((item) => item.type === 'LEAVE').map((item) => item.title)).toEqual([
      '데모 관리자',
      '데모 관리자',
    ]);
  });

  it('월말에 시작해 다음 달에 끝나는 일정도 범위와 겹치면 찾는다', async () => {
    vi.mocked(Schedule.find).mockReturnValue(lean([]) as never);
    await titles('from=2027-01-01&to=2027-01-31');
    expect(Schedule.find).toHaveBeenCalledWith(
      expect.objectContaining({
        startAt: { $lt: KST('2027-02-01') },
        endAt: { $gte: KST('2027-01-01') },
      }),
    );
  });
});

describe('POST /api/schedules', () => {
  const create = (data: Record<string, unknown>) =>
    POST(send('POST', '/api/schedules', data), noParams);
  const special = {
    cohortId: null,
    type: 'SPECIAL',
    title: '특강',
    startAt: KST('2026-12-21', '14:00').toISOString(),
    endAt: KST('2026-12-21', '16:00').toISOString(),
  };

  it('manager는 403', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    expect((await create(special)).status).toBe(403);
  });

  it('매주 월·금 반복은 공휴일(12-25 금)을 건너뛰고 MANUAL로 저장한다', async () => {
    const response = await create({
      ...special,
      repeat: { weekdays: ['MON', 'FRI'], until: '2027-01-04' },
    });
    const body = await read(response);

    expect(response.status).toBe(201);
    expect(body.data).toEqual({ createdCount: 3, recurrenceId: RECURRENCE_ID });
    const [docs] = vi.mocked(Schedule.insertMany).mock.calls[0]! as unknown as [
      { startAt: Date; source: string }[],
    ];
    expect(docs.map((doc) => doc.startAt.toISOString())).toEqual([
      KST('2026-12-21', '14:00').toISOString(),
      KST('2026-12-28', '14:00').toISOString(),
      KST('2027-01-04', '14:00').toISOString(),
    ]);
    expect(docs[0]?.source).toBe('MANUAL');
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'SCHEDULE',
      targetId: RECURRENCE_ID,
      summary: '일정 3건 등록',
    });
  });

  it('연차·병가는 제목 없이 등록하고, 제목을 보내도 저장하지 않는다', async () => {
    const leave = { ...special, type: 'LEAVE', adminUserId: ADMIN_ID };
    for (const title of [undefined, '', '개인 사유']) {
      vi.mocked(Schedule.create).mockClear();
      expect((await create({ ...leave, title })).status).toBe(201);
      const [doc] = vi.mocked(Schedule.create).mock.calls[0]! as unknown as [
        Record<string, unknown>,
      ];
      expect(doc).toMatchObject({ type: 'LEAVE', adminUserId: ADMIN_ID });
      expect(doc.title).toBeUndefined();
    }
  });

  it('다른 유형은 제목이 없거나 비면 400 fields.title', async () => {
    for (const title of [undefined, '', '  ']) {
      const response = await create({ ...special, title });
      expect(response.status).toBe(400);
      expect((await read(response)).error?.fields?.title).toBe('제목을 입력해 주세요.');
    }
    expect(Schedule.create).not.toHaveBeenCalled();
  });

  it('만들 날짜가 없으면 400 fields.repeat', async () => {
    const body = await read(
      await create({
        ...special,
        startAt: KST('2026-12-25', '14:00').toISOString(),
        endAt: KST('2026-12-25', '16:00').toISOString(),
        repeat: { weekdays: ['FRI'], until: '2026-12-31' },
      }),
    );
    expect(body.error?.fields?.repeat).toBe(
      '등록할 날짜가 없습니다. 반복 요일과 종료일을 확인해 주세요.',
    );
  });

  it('없는 기수는 400 "기수를 선택해 주세요.", 비활성 관리자의 연차는 400', async () => {
    vi.mocked(Cohort.exists).mockResolvedValue(null);
    const missing = await read(await create({ ...special, cohortId: COHORT_ID }));
    expect(missing.error?.fields?.cohortId).toBe('기수를 선택해 주세요.');

    countDocuments.mockResolvedValue(0);
    const leave = await read(await create({ ...special, type: 'LEAVE', adminUserId: ADMIN_ID }));
    expect(leave.error?.fields?.adminUserId).toBe('관리자를 선택해 주세요.');
    expect(Schedule.create).not.toHaveBeenCalled();
  });
});

describe('PATCH·DELETE /api/schedules/[id]', () => {
  const patch = (data: unknown, scope = 'one') =>
    PATCH(send('PATCH', `/api/schedules/${ID}?scope=${scope}`, data), ctx);

  beforeEach(() => {
    vi.mocked(Schedule.findById).mockReturnValue(lean(schedule()) as never);
  });

  it('없는 일정은 404', async () => {
    vi.mocked(Schedule.findById).mockReturnValue(lean(null) as never);
    expect((await patch({ title: '수업' })).status).toBe(404);
  });

  it('수업을 다른 유형으로 바꾸면 400, 수업이 아닌 일정의 휴강은 400', async () => {
    expect((await read(await patch({ type: 'SPECIAL' }))).error?.fields?.type).toBe(
      '이 일정은 유형을 바꿀 수 없습니다.',
    );
    vi.mocked(Schedule.findById).mockReturnValue(lean(schedule({ type: 'SPECIAL' })) as never);
    expect((await read(await patch({ canceled: true }))).error?.fields?.canceled).toBe(
      '수업만 휴강 처리할 수 있습니다.',
    );
    expect(Schedule.bulkWrite).not.toHaveBeenCalled();
  });

  it('이후 모두: 같은 묶음의 이후 일정에 시각(HH:mm)만 적용한다', async () => {
    const later = schedule({ _id: '9'.repeat(24), startAt: KST('2026-12-22', '09:00') });
    vi.mocked(Schedule.find).mockReturnValue(lean([schedule(), later]) as never);

    const response = await patch(
      {
        startAt: KST('2026-12-21', '10:00').toISOString(),
        endAt: KST('2026-12-21', '17:00').toISOString(),
      },
      'following',
    );

    expect((await read(response)).data).toEqual({ updatedCount: 2 });
    expect(Schedule.find).toHaveBeenCalledWith({
      recurrenceId: RECURRENCE_ID,
      startAt: { $gte: KST('2026-12-21', '09:00') },
    });
    const [ops] = vi.mocked(Schedule.bulkWrite).mock.calls[0]! as unknown as [
      { updateOne: { update: { $set: { startAt: Date; endAt: Date } } } }[],
    ];
    expect(ops[1]?.updateOne.update.$set.startAt).toEqual(KST('2026-12-22', '10:00'));
    expect(ops[1]?.updateOne.update.$set.endAt).toEqual(KST('2026-12-22', '17:00'));
  });

  it('이 일정만: 수업 종료를 다음 날로 보내면 400, 저장하지 않는다', async () => {
    const response = await patch({
      startAt: KST('2026-12-21', '23:00').toISOString(),
      endAt: KST('2026-12-22', '01:00').toISOString(),
    });

    expect(response.status).toBe(400);
    expect((await read(response)).error?.fields?.endAt).toBe('시작과 종료는 같은 날이어야 합니다.');
    expect(Schedule.bulkWrite).not.toHaveBeenCalled();
  });

  it('연차·병가 수정은 관리자를 바꾸고, 보낸 제목은 저장하지 않는다', async () => {
    vi.mocked(Schedule.findById).mockReturnValue(
      lean(schedule({ type: 'LEAVE', cohortId: null, recurrenceId: undefined })) as never,
    );
    expect((await patch({ title: '개인 사유', adminUserId: ADMIN_ID })).status).toBe(200);
    const [ops] = vi.mocked(Schedule.bulkWrite).mock.calls[0]! as unknown as [
      { updateOne: { update: Record<string, unknown> } }[],
    ];
    expect(ops[0]?.updateOne.update).toEqual({ $set: { adminUserId: ADMIN_ID } });
  });

  it('휴강 취소는 canceledAt을 지운다', async () => {
    await patch({ canceled: false });
    const [ops] = vi.mocked(Schedule.bulkWrite).mock.calls[0]! as unknown as [
      { updateOne: { update: Record<string, unknown> } }[],
    ];
    expect(ops[0]?.updateOne.update).toEqual({ $set: {}, $unset: { canceledAt: 1 } });
  });

  it('이후 모두 삭제에 출결이 있는 일정이 섞이면 409, 아무것도 지우지 않는다', async () => {
    vi.mocked(Schedule.find).mockReturnValue(lean([schedule()]) as never);
    vi.mocked(Attendance.exists).mockResolvedValue({ _id: ID } as never);

    const response = await DELETE(send('DELETE', `/api/schedules/${ID}?scope=following`), ctx);

    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('SCHEDULE_HAS_ATTENDANCE');
    expect(Schedule.deleteMany).not.toHaveBeenCalled();
  });

  it('출결이 없으면 지우고 감사 로그', async () => {
    vi.mocked(Attendance.exists).mockResolvedValue(null);
    vi.mocked(Schedule.deleteMany).mockResolvedValue({ deletedCount: 1 } as never);

    const response = await DELETE(send('DELETE', `/api/schedules/${ID}`), ctx);

    expect((await read(response)).data).toEqual({ deletedCount: 1 });
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'SCHEDULE',
      targetId: ID,
      summary: '일정 1건 삭제',
    });
  });
});
