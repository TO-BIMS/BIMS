import type { z } from 'zod';

import { apiErrors } from '../errors/api-errors';
import { zodErrorToFields } from '../errors/zod-error-to-fields';
import { toErrorResponse } from './to-error-response';

// 모든 Route Handler가 쓰는 래퍼 (이슈 #64, 00번 "API 응답 형식"·"API 스키마").
// 경로 [id]·query·body를 스키마로 검사하고(틀리면 400 VALIDATION_ERROR + fields),
// 응답을 응답 스키마로 골라 담아 보내며, 던진 에러를 모두 00번 실패 응답으로 바꾼다.
//
// export const GET = createRouteHandler({
//   params: z.object({ id: idParam }),
//   response: dataResponse(postDetailSchema),
//   handler: async ({ request, params }) => {
//     const session = await requireMember(request.headers);
//     return { data: await findPost(params.id, session) };
//   },
// });

type AnySchema = z.ZodType;
type Parsed<S> = S extends AnySchema ? z.output<S> : undefined;

/** Next.js 16 Route Handler 두 번째 인자. 정적 경로면 params는 빈 객체 */
export type RouteHandlerContext = { params: Promise<Record<string, string | string[]>> };

export type RouteHandlerInput<P, Q, B> = {
  request: Request;
  params: Parsed<P>;
  query: Parsed<Q>;
  body: Parsed<B>;
};

/** 검사 전 단계 훅 (예: 공개 폼 요청 제한·honeypot). Response를 돌려주면 그대로 응답한다 */
export type RouteHandlerBefore = (input: {
  request: Request;
  /** JSON 본문(검사 전). 본문이 없거나 GET이면 undefined */
  rawBody: unknown;
}) => Promise<Response | undefined | void> | Response | undefined | void;

/** 응답 스키마가 있으면 envelope(`{ data }`·`{ data, page }`), 없으면 Response를 직접 돌려준다 */
type HandlerResult<R> = R extends AnySchema ? z.input<R> | Response : Response;

export type RouteHandlerConfig<
  P extends AnySchema | undefined,
  Q extends AnySchema | undefined,
  B extends AnySchema | undefined,
  R extends AnySchema | undefined,
> = {
  /** 경로 매개변수 스키마 (예: `z.object({ id: idParam })`) */
  params?: P;
  /** 쿼리 문자열 스키마 (숫자는 z.coerce, 불리언은 'true'·'false' 문자열만, 00번) */
  query?: Q;
  /** JSON 요청 본문 스키마 */
  body?: B;
  /** 응답 envelope 스키마 (`dataResponse(x)`·`pageResponse(x)`·`dataResponse(okSchema)`) */
  response?: R;
  /** 성공 HTTP 상태. 생성(POST로 새 문서)은 201, 그 밖은 200 (00번) */
  status?: 200 | 201;
  before?: RouteHandlerBefore;
  handler: (input: RouteHandlerInput<P, Q, B>) => Promise<HandlerResult<R>>;
};

const BODYLESS_METHODS = new Set(['GET', 'HEAD']);

/** JSON 본문 읽기. 비어 있으면 undefined, JSON이 아니면 400 */
const readJsonBody = async (request: Request): Promise<unknown> => {
  if (BODYLESS_METHODS.has(request.method)) {
    return undefined;
  }
  const text = await request.text();
  if (text.trim() === '') {
    return undefined;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw apiErrors.validation();
  }
};

/** 스키마가 있으면 검사해 결과를, 없으면 undefined. 실패하면 400 VALIDATION_ERROR + fields */
const parseWith = <S extends AnySchema | undefined>(
  schema: S | undefined,
  value: unknown,
): Parsed<S> => {
  if (!schema) {
    return undefined as Parsed<S>;
  }
  const result = schema.safeParse(value);
  if (!result.success) {
    throw apiErrors.validation(zodErrorToFields(result.error));
  }
  return result.data as Parsed<S>;
};

export const createRouteHandler = <
  P extends AnySchema | undefined = undefined,
  Q extends AnySchema | undefined = undefined,
  B extends AnySchema | undefined = undefined,
  R extends AnySchema | undefined = undefined,
>(
  config: RouteHandlerConfig<P, Q, B, R>,
) => {
  const routeHandler = async (
    request: Request,
    context?: RouteHandlerContext,
  ): Promise<Response> => {
    try {
      const params = parseWith(config.params, (await context?.params) ?? {});

      const rawBody = config.body || config.before ? await readJsonBody(request) : undefined;

      if (config.before) {
        const early = await config.before({ request, rawBody });
        if (early) {
          return early;
        }
      }

      const query = parseWith(config.query, Object.fromEntries(new URL(request.url).searchParams));
      const body = parseWith(config.body, rawBody);

      const result = await config.handler({ request, params, query, body });
      if (result instanceof Response) {
        return result;
      }
      if (!config.response) {
        // 타입상 올 수 없다: 응답 스키마가 없으면 handler는 Response를 돌려줘야 한다.
        throw new Error('[@repo/api] response 스키마 없이 Response가 아닌 값을 돌려줬습니다.');
      }
      // 응답 스키마로 골라 담는다(스키마에 없는 필드는 빠진다). 모양이 틀리면 서버 버그라 500.
      const payload = config.response.parse(result);
      return Response.json(payload, { status: config.status ?? 200 });
    } catch (error) {
      return toErrorResponse(error);
    }
  };
  return routeHandler;
};
