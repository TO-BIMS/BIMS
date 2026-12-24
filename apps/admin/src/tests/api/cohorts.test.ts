// @vitest-environment node
import { Application, Cohort, CohortQr, Course, getMongoDb, Schedule, Student } from '@repo/db';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getOne, PATCH } from '@/app/api/cohorts/[id]/route';
import { GET as list, POST } from '@/app/api/cohorts/route';
import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';
import { checkUpload, moveUpload, removeObjects } from '@/lib/storage';

const COHORT_ID = '0123456789abcdef01234567';
const COURSE_ID = 'cccccccccccccccccccccccc';
const MANAGER_ID = 'dddddddddddddddddddddddd';

const countDocuments = vi.fn();

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
// 신청 관리 권한은 기본값대로 manager에게만 없다
vi.mock('@/lib/server/role-permissions', () => ({
  canAccess: async (role: string, access: string) =>
    access === 'APPLICATIONS' && role !== 'manager',
}));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['dddddddddddddddddddddddd', '데모 매니저']])),
}));
vi.mock('@/lib/storage', () => ({
  checkUpload: vi.fn(),
  moveUpload: vi.fn(async (key: string) => key.replace('temp/', 'cms/instructors/')),
  removeObjects: vi.fn(),
  publicUrl: (key: string) => `https://cdn/${key}`,
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(async () => ({
    connection: { transaction: async (run: (session: string) => Promise<void>) => run('session') },
    Types: {
      ObjectId: class {
        toString = () => '0123456789abcdef01234567';
      },
    },
  })),
  getMongoDb: vi.fn(),
  toObjectId: (id: string) => id,
  Application: { aggregate: vi.fn() },
  Student: { aggregate: vi.fn() },
  Cohort: {
    find: vi.fn(),
    findById: vi.fn(),
    exists: vi.fn(),
    create: vi.fn(),
    updateOne: vi.fn(),
  },
  CohortQr: { create: vi.fn() },
  Course: { find: vi.fn(), findById: vi.fn(), exists: vi.fn() },
  Schedule: { findOne: vi.fn(), deleteMany: vi.fn(), insertMany: vi.fn() },
}));

const WIDE = { width: 1920, height: 1080 }; // 16:9
const TALL = { width: 810, height: 1080 }; // 3:4
const mockImages = (sizes: Record<string, { width: number; height: number }>) =>
  vi.mocked(checkUpload).mockImplementation(async (key) => ({
    contentType: 'image/webp',
    dimensions: sizes[key] ?? null,
  }));
const teach = (...imageKeys: string[]) =>
  imageKeys.map((imageKey, i) => ({ name: `강사${i}`, imageKey }));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const KST = (date: string, time = '00:00') => new Date(`${date}T${time}:00+09:00`);

const cohortDoc = (overrides: Record<string, unknown> = {}) => ({
  _id: COHORT_ID,
  courseId: COURSE_ID,
  number: 16,
  name: 'FE 16기',
  capacity: 30,
  recruitStartAt: new Date('2026-11-01T00:00:00Z'),
  recruitEndAt: new Date('2026-11-30T00:00:00Z'),
  startDate: KST('2026-12-21'),
  endDate: KST('2026-12-25'),
  status: 'RECRUITING',
  classTime: { days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], start: '09:00', end: '18:00' },
  instructors: [{ name: '김강사', imageKey: 'cms/instructors/a.webp', order: 0 }],
  classManagerIds: [],
  adminIds: [],
  options: { portfolio: 'OFF', essay: 'OFF' },
  createdAt: new Date('2026-10-01T00:00:00Z'),
  ...overrides,
});
const fields = {
  number: 16,
  name: 'FE 16기',
  capacity: 30,
  recruitStartAt: '2026-11-01T00:00:00.000Z',
  recruitEndAt: '2026-11-30T00:00:00.000Z',
  startDate: '2026-12-21',
  endDate: '2026-12-25',
  status: 'RECRUITING',
  classTime: { days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], start: '09:00', end: '18:00' },
  instructors: [{ name: '김강사', imageKey: 'temp/a.webp' }],
  classManagerIds: [],
  adminIds: [],
  options: { portfolio: 'OFF', essay: 'OFF' },
};
const ctx = { params: Promise.resolve({ id: COHORT_ID }) };
const noParams = { params: Promise.resolve({}) };
const send = (method: string, url: string, data?: unknown) =>
  new Request(`http://localhost${url}`, {
    method,
    body: data === undefined ? undefined : JSON.stringify(data),
  });
const read = async (response: Response) =>
  (await response.json()) as {
    data?: Record<string, unknown>[] & Record<string, unknown>;
    error?: { code: string; fields?: Record<string, string> };
  };
const asRole = (role: string) =>
  vi
    .mocked(requireAdmin)
    .mockResolvedValue({ session: { user: { id: MANAGER_ID } }, role } as never);

beforeEach(() => {
  vi.clearAllMocks();
  // 수료일(12-25) 전으로 고정한다. 지나면 자동 종료라 admin이 수정할 수 없다
  vi.useFakeTimers({ now: KST('2026-12-21', '12:00'), toFake: ['Date'] });
  asRole('admin');
  mockImages({ 'temp/a.webp': WIDE });
  vi.mocked(getMongoDb).mockReturnValue({ collection: () => ({ countDocuments }) } as never);
  vi.mocked(Course.find).mockReturnValue(
    lean([{ _id: COURSE_ID, name: '프론트엔드', code: 'FE' }]) as never,
  );
  vi.mocked(Course.findById).mockReturnValue(lean({ slug: 'fe' }) as never);
  vi.mocked(Course.exists).mockResolvedValue({ _id: COURSE_ID } as never);
  vi.mocked(Cohort.exists).mockResolvedValue(null);
  vi.mocked(Cohort.findById).mockReturnValue(lean(cohortDoc()) as never);
  vi.mocked(Application.aggregate).mockResolvedValue([{ _id: COHORT_ID, count: 3, accepted: 2 }]);
  vi.mocked(Student.aggregate).mockResolvedValue([]);
  vi.mocked(Schedule.findOne).mockReturnValue({
    session: () => lean({ recurrenceId: 'rrrrrrrrrrrrrrrrrrrrrrrr' }),
  } as never);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('GET /api/cohorts', () => {
  it('manager도 조회할 수 있고 신청 수는 null, 합격 수와 생성 시각은 온다', async () => {
    asRole('manager');
    vi.mocked(Cohort.find).mockReturnValue({ sort: () => lean([cohortDoc()]) } as never);

    const body = await read(await list(send('GET', '/api/cohorts'), noParams));

    expect(body.data?.[0]).toMatchObject({
      courseName: '프론트엔드',
      courseCode: 'FE',
      applicationCount: null,
      acceptedCount: 2,
      createdAt: '2026-10-01T00:00:00.000Z',
      startDate: '2026-12-21',
    });
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers));
  });

  it('수료일 다음 날 0시(KST)부터 목록과 상세 모두 ENDED', async () => {
    const saved = cohortDoc({ status: 'IN_PROGRESS' });
    vi.mocked(Cohort.find).mockReturnValue({ sort: () => lean([saved]) } as never);
    vi.mocked(Cohort.findById).mockReturnValue(lean(saved) as never);
    const statuses = async () => [
      (await read(await list(send('GET', '/api/cohorts'), noParams))).data?.[0]?.status,
      (await read(await getOne(send('GET', '/'), ctx))).data?.status,
    ];
    vi.setSystemTime(KST('2026-12-25', '23:59'));
    expect(await statuses()).toEqual(['IN_PROGRESS', 'IN_PROGRESS']);
    vi.setSystemTime(KST('2026-12-26'));
    expect(await statuses()).toEqual(['ENDED', 'ENDED']);
  });

  it('상세는 담당자 이름과 공개 주소를 붙인다', async () => {
    vi.mocked(Cohort.findById).mockReturnValue(
      lean(cohortDoc({ classManagerIds: [MANAGER_ID] })) as never,
    );
    const body = await read(await getOne(send('GET', `/api/cohorts/${COHORT_ID}`), ctx));
    expect(body.data).toMatchObject({
      applicationCount: 3,
      classManagers: [{ id: MANAGER_ID, name: '데모 매니저' }],
      publicPath: '/courses/fe/16',
    });
  });
});

describe('POST /api/cohorts', () => {
  const create = (data: unknown) => POST(send('POST', '/api/cohorts', data), noParams);

  it('없는 과정은 400 fields.courseId', async () => {
    vi.mocked(Course.exists).mockResolvedValue(null);
    const body = await read(await create({ courseId: COURSE_ID, ...fields }));
    expect(body.error?.fields?.courseId).toBe('존재하지 않는 과정입니다.');
  });

  it('같은 과정에 같은 번호가 있으면 409 COHORT_NUMBER_TAKEN', async () => {
    vi.mocked(Cohort.exists).mockResolvedValue({ _id: COHORT_ID } as never);
    const response = await create({ courseId: COURSE_ID, ...fields });
    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('COHORT_NUMBER_TAKEN');
  });

  it('담당 클래스 매니저에 manager가 아닌 계정을 넣으면 400', async () => {
    countDocuments.mockResolvedValue(0);
    const body = await read(
      await create({ courseId: COURSE_ID, ...fields, classManagerIds: [MANAGER_ID] }),
    );
    expect(body.error?.fields?.classManagerIds).toBe('담당 클래스 매니저를 다시 선택해 주세요.');
    expect(Cohort.create).not.toHaveBeenCalled();
  });

  it('기수·QR·자동 수업을 함께 만들고, 공휴일(12-25) 수업은 휴강으로 저장한다', async () => {
    const response = await create({ courseId: COURSE_ID, ...fields });

    expect(response.status).toBe(201);
    expect(moveUpload).toHaveBeenCalledWith('temp/a.webp', 'INSTRUCTOR', 'image/webp');
    expect(CohortQr.create).toHaveBeenCalledWith(
      [{ cohortId: expect.anything(), token: expect.stringMatching(/^[\w-]{32}$/) }],
      { session: 'session' },
    );
    const [schedules] = vi.mocked(Schedule.insertMany).mock.calls[0]! as unknown as [
      { startAt: Date; canceledAt?: Date; title: string }[],
    ];
    expect(schedules).toHaveLength(5);
    expect(schedules[0]?.startAt.toISOString()).toBe('2026-12-21T00:00:00.000Z');
    expect(schedules[0]?.title).toBe('FE 16기 정규 수업');
    expect(schedules[3]?.canceledAt).toBeUndefined();
    expect(schedules[4]?.canceledAt).toBeInstanceOf(Date);
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'COHORT',
      targetId: COHORT_ID,
      summary: 'FE 16기 기수 생성',
    });
  });
});

describe('기수 종료 권한 (04번)', () => {
  const PAST = { startDate: '2026-12-01', endDate: '2026-12-20' };
  const running = { status: 'IN_PROGRESS' };
  const create = (changes: object) =>
    POST(send('POST', '/api/cohorts', { courseId: COURSE_ID, ...fields, ...changes }), noParams);
  const update = (saved: Record<string, unknown>, changes: object) => {
    vi.mocked(Cohort.findById).mockReturnValue(lean(cohortDoc(saved)) as never);
    return PATCH(send('PATCH', '/', { ...fields, ...running, ...changes }), ctx);
  };
  const cases: [string, number, () => Promise<Response>][] = [
    ['종료로 변경', 200, () => update(running, { status: 'ENDED' })],
    ['지난 수료일로 변경', 200, () => update(running, PAST)],
    ['조기 종료한 기수 되돌리기', 200, () => update({ status: 'ENDED' }, {})],
    [
      '자동 종료된 기수의 수료일 연장',
      200,
      () => update({ ...running, endDate: KST('2026-12-20') }, {}),
    ],
    ['종료 상태로 등록', 201, () => create({ status: 'ENDED' })],
    ['지난 수료일로 등록', 201, () => create({ ...running, ...PAST })],
  ];

  it.each(cases)('%s: admin은 403이고 아무것도 바꾸지 않는다', async (_, _status, run) => {
    const response = await run();
    expect(response.status).toBe(403);
    expect((await read(response)).error).toMatchObject({
      code: 'FORBIDDEN',
      message: '기수 종료와 종료된 기수의 수정은 super_admin만 할 수 있습니다.',
    });
    expect(checkUpload).not.toHaveBeenCalled();
    expect(Cohort.create).not.toHaveBeenCalled();
    expect(Cohort.updateOne).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it.each(cases)('%s: super_admin은 %i', async (_, status, run) => {
    asRole('super_admin');
    expect((await run()).status).toBe(status);
  });

  it('admin도 종료 전에는 수료일을 미루거나 오늘로 바꿀 수 있다', async () => {
    expect((await update(running, { endDate: '2027-01-29' })).status).toBe(200);
    expect((await update(running, { endDate: '2026-12-21' })).status).toBe(200);
  });
});

describe('강사 이미지 비율 (12번)', () => {
  const create = (instructors: unknown) =>
    POST(send('POST', '/api/cohorts', { courseId: COURSE_ID, ...fields, instructors }), noParams);
  const update = (instructors: unknown) =>
    PATCH(send('PATCH', `/api/cohorts/${COHORT_ID}`, { ...fields, instructors }), ctx);
  const savedWith = (...imageKeys: string[]) =>
    vi
      .mocked(Cohort.findById)
      .mockReturnValue(lean(cohortDoc({ instructors: teach(...imageKeys) })) as never);
  const expectMismatch = async (response: Response) => {
    expect(response.status).toBe(400);
    expect((await read(response)).error).toMatchObject({
      code: 'IMAGE_RATIO_MISMATCH',
      message: '강사가 1명이면 16:9, 2명 이상이면 3:4 비율 이미지만 올릴 수 있습니다',
    });
    expect(moveUpload).not.toHaveBeenCalled();
    expect(removeObjects).not.toHaveBeenCalled();
  };

  it('1명은 16:9만, 2명 이상은 3:4만 통과한다', async () => {
    mockImages({ 'temp/a.webp': TALL, 'temp/b.webp': TALL });
    expect((await create(teach('temp/a.webp', 'temp/b.webp'))).status).toBe(201);
    expect(moveUpload).toHaveBeenCalledTimes(2);

    vi.mocked(moveUpload).mockClear();
    await expectMismatch(await create(teach('temp/a.webp')));
    mockImages({ 'temp/a.webp': WIDE, 'temp/b.webp': WIDE });
    await expectMismatch(await create(teach('temp/a.webp', 'temp/b.webp')));
  });

  it('뒤쪽 한 장이 실패하면 앞 이미지도 옮기지 않는다', async () => {
    mockImages({ 'temp/a.webp': TALL, 'temp/b.webp': WIDE });
    await expectMismatch(await create(teach('temp/a.webp', 'temp/b.webp')));
    expect(checkUpload).toHaveBeenCalledTimes(2);
    expect(Cohort.create).not.toHaveBeenCalled();
  });

  it('저장된 이미지를 남긴 채 1명 ↔ 2명 이상으로 바꾸면 거부한다', async () => {
    mockImages({ 'temp/b.webp': TALL });
    savedWith('cms/instructors/a.webp');
    await expectMismatch(await update(teach('cms/instructors/a.webp', 'temp/b.webp')));
    savedWith('cms/instructors/a.webp', 'cms/instructors/b.webp');
    await expectMismatch(await update(teach('cms/instructors/a.webp')));
    expect(Cohort.updateOne).not.toHaveBeenCalled();
  });

  it('강사 수 구분이 같으면(2명 → 3명) 저장된 이미지는 그대로 통과한다', async () => {
    mockImages({ 'temp/c.webp': TALL });
    const saved = ['cms/instructors/a.webp', 'cms/instructors/b.webp'];
    savedWith(...saved);
    expect((await update(teach(...saved, 'temp/c.webp'))).status).toBe(200);
    expect(checkUpload).toHaveBeenCalledTimes(1);
  });

  it('구분이 바뀌어도 이미지를 모두 새로 올리면 통과한다', async () => {
    mockImages({ 'temp/b.webp': TALL, 'temp/c.webp': TALL });
    savedWith('cms/instructors/a.webp');
    expect((await update(teach('temp/b.webp', 'temp/c.webp'))).status).toBe(200);
    expect(removeObjects).toHaveBeenCalledWith(['cms/instructors/a.webp']);
  });

  it('두 강사가 같은 새 이미지를 쓰면 한 번만 옮긴다', async () => {
    mockImages({ 'temp/a.webp': TALL });
    expect((await create(teach('temp/a.webp', 'temp/a.webp'))).status).toBe(201);
    expect(moveUpload).toHaveBeenCalledTimes(1);
  });
});

describe('PATCH /api/cohorts/[id]', () => {
  const update = (data: unknown) => PATCH(send('PATCH', `/api/cohorts/${COHORT_ID}`, data), ctx);
  const kept = { ...fields, instructors: [{ name: '김강사', imageKey: 'cms/instructors/a.webp' }] };

  it('courseId를 보내면 400', async () => {
    expect((await update({ ...kept, courseId: COURSE_ID })).status).toBe(400);
  });

  it('첫 신청 뒤 모집 옵션을 바꾸면 409 OPTIONS_LOCKED', async () => {
    vi.mocked(Cohort.findById).mockReturnValue(
      lean(cohortDoc({ optionsLockedAt: new Date() })) as never,
    );
    const response = await update({ ...kept, options: { portfolio: 'REQUIRED', essay: 'OFF' } });
    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('OPTIONS_LOCKED');
    expect(Cohort.updateOne).not.toHaveBeenCalled();
  });

  it('이미 저장돼 있던 담당자는 비활성이어도 다시 확인하지 않는다', async () => {
    vi.mocked(Cohort.findById).mockReturnValue(
      lean(cohortDoc({ classManagerIds: [MANAGER_ID] })) as never,
    );
    expect((await update({ ...kept, classManagerIds: [MANAGER_ID] })).status).toBe(200);
    expect(countDocuments).not.toHaveBeenCalled();
    expect(Schedule.deleteMany).not.toHaveBeenCalled();
  });

  it('수업 시간을 바꾸면 내일(KST)부터의 AUTO만 지우고 다시 만든다', async () => {
    const classTime = { ...fields.classTime, start: '10:00' };

    expect((await update({ ...kept, classTime })).status).toBe(200);

    expect(Schedule.deleteMany).toHaveBeenCalledWith(
      { cohortId: COHORT_ID, source: 'AUTO', startAt: { $gte: KST('2026-12-22') } },
      { session: 'session' },
    );
    const [schedules] = vi.mocked(Schedule.insertMany).mock.calls[0]! as unknown as [
      { startAt: Date; recurrenceId: string }[],
    ];
    expect(schedules.map((schedule) => schedule.startAt.toISOString())).toEqual([
      '2026-12-22T01:00:00.000Z',
      '2026-12-23T01:00:00.000Z',
      '2026-12-24T01:00:00.000Z',
      '2026-12-25T01:00:00.000Z',
    ]);
    expect(schedules[0]?.recurrenceId).toBe('rrrrrrrrrrrrrrrrrrrrrrrr');
  });

  it('뺀 강사 이미지는 저장 뒤 R2에서 지운다', async () => {
    await update({ ...kept, instructors: [] });
    expect(removeObjects).toHaveBeenCalledWith(['cms/instructors/a.webp']);
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'COHORT',
      targetId: COHORT_ID,
      summary: 'FE 16기 기수 수정',
    });
  });
});
