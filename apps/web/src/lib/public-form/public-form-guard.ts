import 'server-only';

import type { RouteHandlerBefore } from '@repo/api';

import type { PublicForm } from '@/lib/constants';
import { isHoneypotFilled } from '@/lib/utils/public-form';

import { checkPublicFormRateLimit } from './check-public-form-rate-limit';

/**
 * 공개 POST의 createRouteHandler `before` 훅 (00번 "공개 POST 보호", 05·11번 처리 순서 1).
 * 1) 횟수 제한(넘으면 429) 2) honeypot이 채워지면 저장하지 않고 성공처럼 응답한다.
 *
 * export const POST = createRouteHandler({
 *   before: publicFormGuard('INQUIRY', () => respondData({ ok: true }, 201)),
 *   body: createInquiryRequestSchema, ...
 * });
 */
export const publicFormGuard =
  (form: PublicForm, honeypotResponse: () => Response): RouteHandlerBefore =>
  async ({ request, rawBody }) => {
    await checkPublicFormRateLimit(request.headers, form);
    if (isHoneypotFilled(rawBody)) {
      return honeypotResponse();
    }
    return undefined;
  };
