import * as Sentry from '@sentry/nextjs';

import { isApiError } from '../errors/api-error';
import { apiErrors } from '../errors/api-errors';
import { respondError } from '../response/respond-error';

/**
 * Route Handler에서 던진 값 → 실패 응답 (00번 "API 응답 형식").
 * - ApiError: 그 코드·문구 그대로 (5xx면 Sentry에도 보고)
 * - 그 밖의 예상 못 한 오류: Sentry 보고 후 500 INTERNAL. 내부 정보(스택, 메시지)는 응답에 넣지 않는다.
 * Sentry 옵션(dataCollection)이 개인정보 수집을 끄므로 여기서는 에러 객체만 넘긴다.
 */
export const toErrorResponse = (error: unknown): Response => {
  if (isApiError(error)) {
    if (error.status >= 500) {
      Sentry.captureException(error);
    }
    return respondError(error);
  }
  Sentry.captureException(error);
  return respondError(apiErrors.internal());
};
