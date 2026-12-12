import type { ErrorResponse } from '@repo/db/schemas';

import type { ApiError } from '../errors/api-error';

/** ApiError → 실패 응답 `{ error: { code, message, fields?, retryAfterSec? } }` (00번) */
export const toErrorBody = (error: ApiError): ErrorResponse => ({
  error: {
    code: error.code,
    message: error.message,
    ...(error.fields && Object.keys(error.fields).length > 0 && { fields: error.fields }),
    ...(error.retryAfterSec !== undefined && { retryAfterSec: error.retryAfterSec }),
  },
});

/** 429는 표준 `Retry-After` 헤더도 함께 보낸다 */
export const respondError = (error: ApiError): Response =>
  Response.json(toErrorBody(error), {
    status: error.status,
    ...(error.retryAfterSec !== undefined && {
      headers: { 'Retry-After': String(error.retryAfterSec) },
    }),
  });
