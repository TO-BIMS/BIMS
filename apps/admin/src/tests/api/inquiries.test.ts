// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Course, Inquiry } from '@repo/db';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as reply } from '@/app/api/inquiries/[id]/reply/route';
import { GET as getOne, PATCH } from '@/app/api/inquiries/[id]/route';
import { GET as list } from '@/app/api/inquiries/route';
import { requireAdmin } from '@/lib/auth';
import { notify } from '@/lib/email';
import { recordAudit } from '@/lib/server/audit';

const ID = '0123456789abcdef01234567';
const ADMIN_ID = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const COURSE_ID = 'cccccccccccccccccccccccc';
const AT = new Date('2026-12-17T00:00:00.000Z');

const chain = { sort: vi.fn(), skip: vi.fn(), limit: vi.fn(), lean: vi.fn() };
const lean = (value: unknown) => ({ lean: vi.fn().mockResolvedValue(value) });

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/email', () => ({ notify: { inquiryReply: vi.fn() } }));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['bbbbbbbbbbbbbbbbbbbbbbbb', '데모관리자']])),
}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  Course: { find: vi.fn() },
  Inquiry: { find: vi.fn(), countDocuments: vi.fn(), findById: vi.fn(), findOneAndUpdate: vi.fn() },
}));

const doc = (overrides: Record<string, unknown> = {}) => ({
  _id: ID,
  name: '홍길동',
  email: 'hong@example.com',
  type: 'COST',
  courseId: COURSE_ID,
  content: '가'.repeat(60),
  status: 'OPEN',
  statusHistory: [],
  createdAt: AT,
  ...overrides,
});
const ctx = { params: Promise.resolve({ id: ID }) };
const send = (method: string, url: string, body?: unknown) =>
  new Request(`http://localhost${url}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const read = async (response: Response) =>
  (await response.json()) as { data?: any; error?: { code: string; message: string } }; // eslint-disable-line @typescript-eslint/no-explicit-any

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN_ID, name: '데모관리자' } },
    role: 'manager',
  } as never);
  vi.mocked(Course.find).mockReturnValue(lean([{ _id: COURSE_ID, name: '프론트엔드' }]) as never);
  for (const fn of [chain.sort, chain.skip, chain.limit]) fn.mockReturnValue(chain);
  vi.mocked(Inquiry.find).mockReturnValue(chain as never);
});

describe('GET /api/inquiries', () => {
  it('비로그인이면 401', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.unauthenticated());
    const response = await list(send('GET', '/api/inquiries'), { params: Promise.resolve({}) });
    expect(response.status).toBe(401);
  });

  it('필터·검색어로 조회하고 내용은 앞 50자, 지운 과정은 null', async () => {
    chain.lean.mockResolvedValue([doc(), doc({ _id: COURSE_ID, courseId: ADMIN_ID })]);
    vi.mocked(Inquiry.countDocuments).mockResolvedValue(2);

    const response = await list(
      send('GET', '/api/inquiries?type=COST&status=OPEN&courseId=' + COURSE_ID + '&q=a.b'),
      { params: Promise.resolve({}) },
    );
    const body = await read(response);

    expect(response.status).toBe(200);
    expect(Inquiry.find).toHaveBeenCalledWith({
      type: 'COST',
      courseId: COURSE_ID,
      status: 'OPEN',
      $or: [
        { name: { $regex: 'a\\.b', $options: 'i' } },
        { email: { $regex: 'a\\.b', $options: 'i' } },
        { content: { $regex: 'a\\.b', $options: 'i' } },
      ],
    });
    expect(body.data[0].contentPreview).toHaveLength(50);
    expect(body.data[0].course).toEqual({ id: COURSE_ID, name: '프론트엔드' });
    expect(body.data[1].course).toBeNull();
  });
});

describe('GET·PATCH /api/inquiries/[id]', () => {
  it('없는 문의는 404', async () => {
    vi.mocked(Inquiry.findById).mockReturnValue(lean(null) as never);
    expect((await getOne(send('GET', `/api/inquiries/${ID}`), ctx)).status).toBe(404);
  });

  it('같은 상태로 바꾸면 409 SAME_STATUS, 기록하지 않는다', async () => {
    vi.mocked(Inquiry.findById).mockReturnValue(lean(doc()) as never);
    const response = await PATCH(send('PATCH', `/api/inquiries/${ID}`, { status: 'OPEN' }), ctx);

    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('SAME_STATUS');
    expect(Inquiry.findOneAndUpdate).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('상태를 바꾸면 from·to·by·at을 남기고 감사 로그', async () => {
    const history = [{ from: 'OPEN', to: 'IN_PROGRESS', by: ADMIN_ID, at: AT }];
    vi.mocked(Inquiry.findById).mockReturnValue(lean(doc()) as never);
    vi.mocked(Inquiry.findOneAndUpdate).mockReturnValue(
      lean(doc({ status: 'IN_PROGRESS', statusHistory: history })) as never,
    );

    const response = await PATCH(
      send('PATCH', `/api/inquiries/${ID}`, { status: 'IN_PROGRESS' }),
      ctx,
    );

    expect(response.status).toBe(200);
    expect((await read(response)).data.statusHistory).toEqual([
      {
        from: 'OPEN',
        to: 'IN_PROGRESS',
        by: { id: ADMIN_ID, name: '데모관리자' },
        at: AT.toISOString(),
      },
    ]);
    expect(vi.mocked(Inquiry.findOneAndUpdate).mock.calls[0]?.[1]).toMatchObject({
      $push: { statusHistory: { from: 'OPEN', to: 'IN_PROGRESS', by: ADMIN_ID } },
    });
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'INQUIRY',
      targetId: ID,
      summary: '문의 1건 상태 변경',
    });
  });
});

describe('POST /api/inquiries/[id]/reply', () => {
  const answer = (body = '답변입니다.') =>
    reply(send('POST', `/api/inquiries/${ID}/reply`, { body }), ctx);

  it('빈 답변은 400 fields.body 한국어 문구, 메일을 보내지 않는다', async () => {
    const response = await answer('  ');
    const body = (await response.json()) as { error: { fields: Record<string, string> } };

    expect(response.status).toBe(400);
    expect(body.error.fields.body).toBe('답변 내용을 입력해 주세요.');
    expect(notify.inquiryReply).not.toHaveBeenCalled();
  });

  it('이미 답변한 문의는 409 ALREADY_REPLIED, 메일을 보내지 않는다', async () => {
    vi.mocked(Inquiry.findById).mockReturnValue(
      lean(doc({ reply: { body: 'x', sentBy: ADMIN_ID, sentAt: AT } })) as never,
    );
    const response = await answer();

    expect(response.status).toBe(409);
    expect((await read(response)).error?.code).toBe('ALREADY_REPLIED');
    expect(notify.inquiryReply).not.toHaveBeenCalled();
  });

  it.each([
    ['SKIPPED_DAILY_LIMIT', 429, 'EMAIL_DAILY_LIMIT'],
    ['FAILED', 502, 'EMAIL_FAILED'],
  ] as const)('메일 결과 %s면 %i %s, 저장하지 않는다', async (result, status, code) => {
    vi.mocked(Inquiry.findById).mockReturnValue(lean(doc()) as never);
    vi.mocked(notify.inquiryReply).mockResolvedValue(result);
    const response = await answer();

    expect(response.status).toBe(status);
    expect((await read(response)).error?.code).toBe(code);
    expect(Inquiry.findOneAndUpdate).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('키가 없는 환경은 저장하고 ANSWERED, 보낸 관리자로 상태 이력을 남긴다', async () => {
    const saved = doc({
      status: 'ANSWERED',
      reply: { body: '답변입니다.', sentBy: ADMIN_ID, sentAt: AT },
      statusHistory: [{ from: 'OPEN', to: 'ANSWERED', by: ADMIN_ID, at: AT }],
    });
    vi.mocked(Inquiry.findById).mockReturnValue(lean(doc()) as never);
    vi.mocked(notify.inquiryReply).mockResolvedValue('SKIPPED_NO_KEY');
    vi.mocked(Inquiry.findOneAndUpdate).mockReturnValue(lean(saved) as never);

    const response = await answer();
    const body = await read(response);

    expect(response.status).toBe(200);
    expect(body.data.email).toBe('SKIPPED_NO_KEY');
    expect(body.data.inquiry.repliedAt).toBe(AT.toISOString());
    const [filter, update] = vi.mocked(Inquiry.findOneAndUpdate).mock.calls[0]!;
    expect(filter).toEqual({ _id: ID, reply: { $exists: false } });
    expect(update).toMatchObject({
      $set: { status: 'ANSWERED', reply: { body: '답변입니다.', sentBy: ADMIN_ID } },
      $push: { statusHistory: { from: 'OPEN', to: 'ANSWERED', by: ADMIN_ID } },
    });
    expect(recordAudit).toHaveBeenCalledWith(expect.anything(), {
      action: 'INQUIRY',
      targetId: ID,
      summary: '문의 1건 답변 발송',
    });
  });

  it('이미 ANSWERED면 상태 이력을 더하지 않는다', async () => {
    vi.mocked(Inquiry.findById).mockReturnValue(lean(doc({ status: 'ANSWERED' })) as never);
    vi.mocked(notify.inquiryReply).mockResolvedValue('SENT');
    vi.mocked(Inquiry.findOneAndUpdate).mockReturnValue(lean(doc({ status: 'ANSWERED' })) as never);

    await answer();

    expect(vi.mocked(Inquiry.findOneAndUpdate).mock.calls[0]?.[1]).not.toHaveProperty('$push');
  });

  it('그사이 다른 관리자가 먼저 저장했으면 409 ALREADY_REPLIED', async () => {
    vi.mocked(Inquiry.findById).mockReturnValue(lean(doc()) as never);
    vi.mocked(notify.inquiryReply).mockResolvedValue('SENT');
    vi.mocked(Inquiry.findOneAndUpdate).mockReturnValue(lean(null) as never);

    const response = await answer();

    expect(response.status).toBe(409);
    expect(recordAudit).not.toHaveBeenCalled();
  });
});
