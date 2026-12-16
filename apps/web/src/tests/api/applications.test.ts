// @vitest-environment node
import { ApiError } from '@repo/api';
import { Application, Cohort, Course } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/applications/route';
import { GET } from '@/app/api/apply/[cohort-id]/route';
import { notify } from '@/lib/email';
import { checkPublicFormRateLimit } from '@/lib/public-form/check-public-form-rate-limit';
import { commitUpload, deleteObject } from '@/lib/storage';

const COHORT_ID = 'cccccccccccccccccccccccc';
const DAY_MS = 24 * 60 * 60 * 1000;
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('session'));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/public-form/check-public-form-rate-limit', () => ({
  checkPublicFormRateLimit: vi.fn(),
}));
vi.mock('@/lib/email', () => ({ notify: { applicationReceived: vi.fn() } }));
vi.mock('@/lib/storage', () => ({
  commitUpload: vi.fn(async () => 'applications/abc.pdf'),
  getObjectInfo: vi.fn(async () => ({ size: 2048, mime: 'application/pdf' })),
  deleteObject: vi.fn(),
}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(async () => ({ connection: { transaction } })),
  Application: { exists: vi.fn(), create: vi.fn() },
  Cohort: { findById: vi.fn(), updateOne: vi.fn() },
  Course: { findOne: vi.fn() },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const cohortWith = (options: object, recruitStartAt = new Date(Date.now() - DAY_MS)) => ({
  _id: COHORT_ID,
  courseId: 'dddddddddddddddddddddddd',
  name: 'FE 17기',
  number: 17,
  recruitStartAt,
  recruitEndAt: new Date(recruitStartAt.getTime() + 7 * DAY_MS),
  options,
});
const valid = {
  cohortId: COHORT_ID,
  name: '홍길동',
  email: 'Hong@Example.com',
  agreeApplication: true,
  realEmailConfirmed: true,
};
const submit = (body: unknown) =>
  POST(
    new Request('http://localhost/api/applications', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({}) },
  );
const read = async (response: Response) =>
  (await response.json()) as {
    data?: Record<string, unknown>;
    error?: { code: string; fields?: Record<string, string> };
  };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkPublicFormRateLimit).mockResolvedValue(undefined);
  vi.mocked(Cohort.findById).mockReturnValue(
    lean(cohortWith({ portfolio: 'OPTIONAL', essay: 'OPTIONAL' })) as never,
  );
  vi.mocked(Course.findOne).mockReturnValue(lean({ name: '프론트엔드', code: 'FE' }) as never);
  vi.mocked(Application.exists).mockResolvedValue(null);
});

describe('GET /api/apply/[cohortId]', () => {
  const get = () =>
    GET(new Request(`http://localhost/api/apply/${COHORT_ID}`), {
      params: Promise.resolve({ 'cohort-id': COHORT_ID }),
    });

  it('모집 상태와 옵션을 돌려준다', async () => {
    const body = await read(await get());
    expect(body.data).toMatchObject({
      cohortName: 'FE 17기',
      courseName: '프론트엔드',
      recruitState: 'OPEN',
      options: { portfolio: 'OPTIONAL', essay: 'OPTIONAL' },
    });
  });

  it('비공개 과정의 기수는 404', async () => {
    vi.mocked(Course.findOne).mockReturnValue(lean(null) as never);
    expect((await get()).status).toBe(404);
  });
});

describe('POST /api/applications', () => {
  it('비로그인 신청 201: 이메일 소문자·동의 저장, 옵션 잠금, 신청 완료 메일', async () => {
    const response = await submit(valid);

    expect(response.status).toBe(201);
    expect((await read(response)).data).toEqual({ ok: true });
    const [[saved]] = vi.mocked(Application.create).mock.calls[0]! as unknown as [
      [Record<string, unknown>],
    ];
    expect(saved).toMatchObject({ email: 'hong@example.com', consent: { kind: 'APPLICATION' } });
    expect(Cohort.updateOne).toHaveBeenCalledWith(
      { _id: COHORT_ID, optionsLockedAt: null },
      { $set: { optionsLockedAt: expect.any(Date) } },
      { session: 'session' },
    );
    expect(notify.applicationReceived).toHaveBeenCalledWith({
      to: 'hong@example.com',
      name: '홍길동',
      cohort: { courseCode: 'FE', number: 17 },
    });
  });

  it('모집 기간 밖이면 409 RECRUIT_CLOSED', async () => {
    vi.mocked(Cohort.findById).mockReturnValue(
      lean(cohortWith({ portfolio: 'OFF', essay: 'OFF' }, new Date(Date.now() + DAY_MS))) as never,
    );
    const response = await submit(valid);
    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('RECRUIT_CLOSED');
    expect(Application.create).not.toHaveBeenCalled();
  });

  it('포트폴리오 REQUIRED인데 없으면 400, OFF인데 오면 400', async () => {
    vi.mocked(Cohort.findById).mockReturnValue(
      lean(cohortWith({ portfolio: 'REQUIRED', essay: 'OFF' })) as never,
    );
    const missing = await read(await submit(valid));
    expect(missing.error?.fields?.portfolioKey).toBe('포트폴리오 파일을 첨부해 주세요.');

    vi.mocked(Cohort.findById).mockReturnValue(
      lean(cohortWith({ portfolio: 'OFF', essay: 'OFF' })) as never,
    );
    const extra = await read(
      await submit({ ...valid, portfolioKey: 'temp/a.pdf', essay: '지원합니다' }),
    );
    expect(extra.error?.fields).toEqual({
      portfolioKey: '이 기수는 포트폴리오를 받지 않습니다.',
      essay: '이 기수는 자기소개서를 받지 않습니다.',
    });
    expect(commitUpload).not.toHaveBeenCalled();
  });

  it('같은 이메일(대소문자 무시)로 재신청하면 409 ALREADY_APPLIED', async () => {
    vi.mocked(Application.exists).mockResolvedValue({ _id: 'x' } as never);
    const response = await submit(valid);
    expect(response.status).toBe(409);
    expect(Application.exists).toHaveBeenCalledWith({
      cohortId: COHORT_ID,
      email: 'hong@example.com',
    });
  });

  it('포트폴리오는 서버가 이름·크기·형식을 정하고, 저장이 실패하면 옮긴 파일을 지운다', async () => {
    vi.mocked(Application.create).mockRejectedValueOnce(
      Object.assign(new Error(), { code: 11000 }),
    );

    const response = await submit({ ...valid, portfolioKey: 'temp/abc.pdf' });

    expect(response.status).toBe(409);
    const [[saved]] = vi.mocked(Application.create).mock.calls[0]! as unknown as [
      [Record<string, unknown>],
    ];
    expect(saved.portfolio).toEqual({
      key: 'applications/abc.pdf',
      fileName: '포트폴리오_홍길동.pdf',
      size: 2048,
      mime: 'application/pdf',
    });
    expect(deleteObject).toHaveBeenCalledWith('applications/abc.pdf');
  });

  it('없는 업로드 키는 400 INVALID_UPLOAD', async () => {
    vi.mocked(commitUpload).mockRejectedValueOnce(
      new ApiError(400, 'INVALID_UPLOAD', '파일 업로드가 만료되었습니다. 다시 올려 주세요.'),
    );
    const response = await submit({ ...valid, portfolioKey: 'temp/none.pdf' });
    expect((await read(response)).error?.code).toBe('INVALID_UPLOAD');
  });
});
