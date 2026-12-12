import { dataResponse, idParam } from '@repo/db/schemas';
import * as Sentry from '@sentry/nextjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { ApiError } from '../errors/api-error';
import { apiErrors } from '../errors/api-errors';
import { createRouteHandler } from './create-route-handler';

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));

const VALID_ID = '0123456789abcdef01234567';
const URL_BASE = 'http://localhost/api/posts';

const ctx = (params: Record<string, string> = {}) => ({ params: Promise.resolve(params) });

const post = (body: string, url = URL_BASE) =>
  new Request(url, { method: 'POST', body, headers: { 'content-type': 'application/json' } });

type JsonBody = {
  data?: unknown;
  error: { code: string; message: string; fields?: Record<string, string>; retryAfterSec?: number };
};

const readJson = async (response: Response) => (await response.json()) as JsonBody;

beforeEach(() => {
  vi.mocked(Sentry.captureException).mockClear();
});

describe('createRouteHandler: 요청 검사', () => {
  const GET = createRouteHandler({
    params: z.object({ id: idParam }),
    query: z.object({ page: z.coerce.number().int().min(1).default(1) }),
    response: dataResponse(z.object({ id: z.string(), page: z.number() })),
    handler: async ({ params, query }) => ({ data: { id: params.id, page: query.page } }),
  });

  it('경로 [id]와 query를 검사해 넘긴다', async () => {
    const response = await GET(new Request(`${URL_BASE}?page=2`), ctx({ id: VALID_ID }));
    expect(response.status).toBe(200);
    expect(await readJson(response)).toEqual({ data: { id: VALID_ID, page: 2 } });
  });

  it('형식이 틀린 [id]는 404가 아니라 400 VALIDATION_ERROR', async () => {
    const response = await GET(new Request(URL_BASE), ctx({ id: 'nope' }));
    expect(response.status).toBe(400);
    const body = await readJson(response);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.message).toBe('입력값을 확인해 주세요.');
    expect(body.error.fields).toHaveProperty('id');
  });

  it('틀린 query도 400', async () => {
    const response = await GET(new Request(`${URL_BASE}?page=0`), ctx({ id: VALID_ID }));
    expect(response.status).toBe(400);
    expect((await readJson(response)).error.fields).toHaveProperty('page');
  });
});

describe('createRouteHandler: 본문·응답', () => {
  const POST = createRouteHandler({
    body: z.object({ title: z.string().trim().min(2, '제목은 2자 이상') }),
    response: dataResponse(z.object({ id: z.string() })),
    status: 201,
    handler: async ({ body }) => ({ data: { id: VALID_ID, title: body.title, secret: 'x' } }),
  });

  it('검사한 본문을 넘기고, 응답 스키마에 없는 필드는 빼고 201', async () => {
    const response = await POST(post(JSON.stringify({ title: ' 제목 ' })), ctx());
    expect(response.status).toBe(201);
    expect(await readJson(response)).toEqual({ data: { id: VALID_ID } });
  });

  it('본문 검증 실패 → 400 + fields', async () => {
    const response = await POST(post(JSON.stringify({ title: 'a' })), ctx());
    expect(response.status).toBe(400);
    expect((await readJson(response)).error.fields).toEqual({ title: '제목은 2자 이상' });
  });

  it('JSON이 아닌 본문 → 400', async () => {
    const response = await POST(post('{oops'), ctx());
    expect(response.status).toBe(400);
    expect((await readJson(response)).error.code).toBe('VALIDATION_ERROR');
  });

  it('빈 본문은 undefined로 검사한다 → 400', async () => {
    const response = await POST(post(''), ctx());
    expect(response.status).toBe(400);
  });

  it('응답 모양이 틀리면 서버 버그로 500 INTERNAL + Sentry', async () => {
    const BROKEN = createRouteHandler({
      response: dataResponse(z.object({ id: z.string() })),
      // @ts-expect-error 응답 스키마와 다른 모양
      handler: async () => ({ data: { id: 1 } }),
    });
    const response = await BROKEN(new Request(URL_BASE), ctx());
    expect(response.status).toBe(500);
    expect(Sentry.captureException).toHaveBeenCalledOnce();
  });
});

describe('createRouteHandler: 에러 처리', () => {
  it('던진 ApiError는 그대로 응답하고 Sentry에 보내지 않는다', async () => {
    const GET = createRouteHandler({
      handler: async () => {
        throw apiErrors.unauthenticated();
      },
    });
    const response = await GET(new Request(URL_BASE), ctx());
    expect(response.status).toBe(401);
    expect(await readJson(response)).toEqual({
      error: { code: 'UNAUTHENTICATED', message: '로그인이 필요합니다.' },
    });
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });

  it('기능별 ApiError(409 CONFLICT)도 그대로', async () => {
    const GET = createRouteHandler({
      handler: async () => {
        throw new ApiError(409, 'CONFLICT', '이미 사용된 코드입니다.');
      },
    });
    const response = await GET(new Request(URL_BASE), ctx());
    expect(response.status).toBe(409);
  });

  it('예상 못 한 오류 → 500 INTERNAL, 내부 메시지를 노출하지 않고 Sentry 보고', async () => {
    const failure = new Error('mongo: connection refused at 10.0.0.1');
    const GET = createRouteHandler({
      handler: async () => {
        throw failure;
      },
    });
    const response = await GET(new Request(URL_BASE), ctx());
    expect(response.status).toBe(500);
    const text = JSON.stringify(await readJson(response));
    expect(text).toContain('INTERNAL');
    expect(text).not.toContain('mongo');
    expect(Sentry.captureException).toHaveBeenCalledWith(failure);
  });

  it('handler가 Response를 돌려주면 그대로 보낸다', async () => {
    const GET = createRouteHandler({
      handler: async () => new Response('file', { status: 200 }),
    });
    expect(await (await GET(new Request(URL_BASE), ctx())).text()).toBe('file');
  });
});

describe('createRouteHandler: before 훅', () => {
  const handler = vi.fn(async () => ({ data: { ok: true as const } }));
  const POST = createRouteHandler({
    body: z.object({ name: z.string().min(2) }),
    response: dataResponse(z.object({ ok: z.literal(true) })),
    status: 201,
    before: ({ rawBody }) => {
      if ((rawBody as { website?: string } | undefined)?.website) {
        return Response.json({ data: { ok: true } }, { status: 201 });
      }
      return undefined;
    },
    handler,
  });

  beforeEach(() => handler.mockClear());

  it('Response를 돌려주면 검사·handler 없이 그대로 응답한다', async () => {
    const response = await POST(post(JSON.stringify({ name: '', website: 'spam' })), ctx());
    expect(response.status).toBe(201);
    expect(handler).not.toHaveBeenCalled();
  });

  it('통과하면 검사 후 handler', async () => {
    const response = await POST(post(JSON.stringify({ name: '홍길동' })), ctx());
    expect(response.status).toBe(201);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('before에서 던진 ApiError는 그 응답으로', async () => {
    const LIMITED = createRouteHandler({
      before: () => {
        throw apiErrors.rateLimited(42);
      },
      handler: async () => new Response(null, { status: 204 }),
    });
    const response = await LIMITED(post('{}'), ctx());
    expect(response.status).toBe(429);
    expect((await readJson(response)).error.retryAfterSec).toBe(42);
  });
});
