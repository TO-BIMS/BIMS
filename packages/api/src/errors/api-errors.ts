import { ApiError } from './api-error';

// 00번 "공통 에러 코드 (모든 API)" 표 8개. 문구는 표 그대로.
// 기능별 코드(CONFLICT, EXPIRED, INVALID_UPLOAD 등)는 각 명세 문구로 `new ApiError(...)`를 쓴다.

export const COMMON_ERROR_MESSAGES = {
  UNAUTHENTICATED: '로그인이 필요합니다.',
  FORBIDDEN: '권한이 없습니다.',
  BANNED: '커뮤니티 이용이 제한된 계정입니다.',
  DEMO_ACCOUNT_LOCKED: '데모 계정은 변경하거나 삭제할 수 없습니다.',
  NOT_FOUND: '대상을 찾을 수 없습니다.',
  VALIDATION_ERROR: '입력값을 확인해 주세요.',
  RATE_LIMITED: '잠시 후 다시 시도해 주세요.',
  INTERNAL: '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
} as const;

export const apiErrors = {
  /** 401 비로그인 */
  unauthenticated: () =>
    new ApiError(401, 'UNAUTHENTICATED', COMMON_ERROR_MESSAGES.UNAUTHENTICATED),
  /** 403 역할 부족 */
  forbidden: () => new ApiError(403, 'FORBIDDEN', COMMON_ERROR_MESSAGES.FORBIDDEN),
  /** 403 밴된 회원의 쓰기 */
  banned: () => new ApiError(403, 'BANNED', COMMON_ERROR_MESSAGES.BANNED),
  /** 403 데모 계정 보호 */
  demoAccountLocked: () =>
    new ApiError(403, 'DEMO_ACCOUNT_LOCKED', COMMON_ERROR_MESSAGES.DEMO_ACCOUNT_LOCKED),
  /** 404 대상 없음. 기능 명세 문구가 있으면 넘긴다 */
  notFound: (message: string = COMMON_ERROR_MESSAGES.NOT_FOUND) =>
    new ApiError(404, 'NOT_FOUND', message),
  /** 400 검증 실패 */
  validation: (fields?: Record<string, string>) =>
    new ApiError(400, 'VALIDATION_ERROR', COMMON_ERROR_MESSAGES.VALIDATION_ERROR, { fields }),
  /** 429 횟수 제한. 기능 명세 문구(예: 관리자 로그인 차단)가 있으면 넘긴다 */
  rateLimited: (retryAfterSec?: number, message: string = COMMON_ERROR_MESSAGES.RATE_LIMITED) =>
    new ApiError(429, 'RATE_LIMITED', message, { retryAfterSec }),
  /** 500 서버 오류 (내부 정보 노출 금지) */
  internal: () => new ApiError(500, 'INTERNAL', COMMON_ERROR_MESSAGES.INTERNAL),
};
