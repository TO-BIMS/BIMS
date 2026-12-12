// 00번 "API 응답 형식"의 실패 응답 `{ error: { code, message, fields?, retryAfterSec? } }`를 만드는 에러.
// Route Handler 안에서 던지면 createRouteHandler가 같은 모양의 JSON 응답으로 바꾼다.

export type ApiErrorOptions = {
  /** 400 VALIDATION_ERROR의 필드별 메시지 */
  fields?: Record<string, string>;
  /** 429 RATE_LIMITED에서 다시 시도할 수 있을 때까지 남은 초 */
  retryAfterSec?: number;
};

export class ApiError extends Error {
  readonly status: number;
  /** 영문 대문자 스네이크 (예: VALIDATION_ERROR) */
  readonly code: string;
  readonly fields?: Record<string, string>;
  readonly retryAfterSec?: number;

  constructor(status: number, code: string, message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = options.fields;
    this.retryAfterSec = options.retryAfterSec;
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;
