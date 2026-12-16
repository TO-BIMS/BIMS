// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Cohort, Course } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, PATCH } from '@/app/api/courses/[id]/route';
import { GET, POST } from '@/app/api/courses/route';
import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';

const ID = '0123456789abcdef01234567';
const AT = new Date('2026-12-17T00:00:00.000Z');

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  Cohort: { aggregate: vi.fn(), exists: vi.fn() },
  Course: {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    exists: vi.fn(),
    deleteOne: vi.fn(),
  },
}));

const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });
const course = (overrides: Record<string, unknown> = {}) => ({
  _id: ID,
  code: 'FE',
  name: '프론트엔드',
  slug: 'frontend',
  templateKey: 'fe',
  summary: '',
  order: 0,
  isVisible: false,
  createdAt: AT,
  ...overrides,
});
const body = {
  code: 'FE',
  name: '프론트엔드',
  slug: 'frontend',
  templateKey: 'fe',
  summary: '',
  isVisible: false,
};
const ctx = { params: Promise.resolve({ id: ID }) };
const noParams = { params: Promise.resolve({}) };
const send = (method: string, data?: unknown) =>
  new Request('http://localhost/api/courses', {
    method,
    body: data === undefined ? undefined : JSON.stringify(data),
  });
const duplicate = (field: string) =>
  Object.assign(new Error('dup'), { code: 11000, keyPattern: { [field]: 1 } });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ID } },
    role: 'admin',
  } as never);
  vi.mocked(Cohort.aggregate).mockResolvedValue([]);
});

describe('/api/courses', () => {
  it('manager는 403 (admin+)', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    expect((await GET(send('GET'), noParams)).status).toBe(403);
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers), ['super_admin', 'admin']);
  });

  it('목록은 order 순, 기수 수를 붙인다', async () => {
    vi.mocked(Course.find).mockReturnValue({ sort: () => lean([course()]) } as never);
    vi.mocked(Cohort.aggregate).mockResolvedValue([{ _id: ID, count: 2 }]);
    const json = (await (await GET(send('GET'), noParams)).json()) as {
      data: { cohortCount: number }[];
    };
    expect(json.data[0]?.cohortCount).toBe(2);
  });

  it('생성은 201, 맨 뒤 order, 고른 공개 여부 그대로, 감사 로그', async () => {
    vi.mocked(Course.findOne).mockReturnValue({ sort: () => lean(course({ order: 4 })) } as never);
    vi.mocked(Course.create).mockResolvedValue({ toObject: () => course({ order: 5 }) } as never);

    const response = await POST(send('POST', body), noParams);

    expect(response.status).toBe(201);
    expect(Course.create).toHaveBeenCalledWith({ ...body, order: 5 });
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'COURSE',
      targetId: ID,
      summary: '과정 1개 생성',
    });
  });

  it.each([
    ['slug', 'SLUG_TAKEN'],
    ['code', 'CODE_TAKEN'],
  ])('%s 중복은 409 %s', async (field, code) => {
    vi.mocked(Course.findOne).mockReturnValue({ sort: () => lean(null) } as never);
    vi.mocked(Course.create).mockRejectedValue(duplicate(field));
    const response = await POST(send('POST', body), noParams);
    expect(response.status).toBe(409);
    expect(((await response.json()) as { error: { code: string } }).error.code).toBe(code);
  });

  it('slug 형식 위반과 enum 밖 templateKey, 공개 여부 없음은 400', async () => {
    for (const wrong of [
      { slug: 'Front End' },
      { templateKey: 'java' },
      { isVisible: undefined },
    ]) {
      expect((await POST(send('POST', { ...body, ...wrong }), noParams)).status).toBe(400);
    }
    expect(Course.create).not.toHaveBeenCalled();
  });
});

describe('/api/courses/[id]', () => {
  it('slug를 바꾸고 같은 slug면 409 SLUG_TAKEN', async () => {
    vi.mocked(Course.findByIdAndUpdate).mockReturnValue({
      lean: vi.fn().mockRejectedValue(duplicate('slug')),
    } as never);
    const response = await PATCH(send('PATCH', { slug: 'backend' }), ctx);
    expect(response.status).toBe(409);
  });

  it('없는 과정 수정은 404', async () => {
    vi.mocked(Course.findByIdAndUpdate).mockReturnValue(lean(null) as never);
    expect((await PATCH(send('PATCH', { isVisible: true }), ctx)).status).toBe(404);
  });

  it('기수가 있으면 삭제 409 COURSE_HAS_COHORTS, 감사 로그 없음', async () => {
    vi.mocked(Course.exists).mockResolvedValue({ _id: ID } as never);
    vi.mocked(Cohort.exists).mockResolvedValue({ _id: ID } as never);
    const response = await DELETE(send('DELETE'), ctx);
    expect(response.status).toBe(409);
    expect(((await response.json()) as { error: { code: string } }).error.code).toBe(
      'COURSE_HAS_COHORTS',
    );
    expect(Course.deleteOne).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('기수가 없으면 삭제하고 감사 로그', async () => {
    vi.mocked(Course.exists).mockResolvedValue({ _id: ID } as never);
    vi.mocked(Cohort.exists).mockResolvedValue(null);
    expect((await DELETE(send('DELETE'), ctx)).status).toBe(200);
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'COURSE',
      targetId: ID,
      summary: '과정 1개 삭제',
    });
  });
});
