import { ApiError } from './axios-instance';

/** 대상이 없거나(삭제) 숨김 처리되어 보여 줄 수 없을 때 */
export const isNotFoundError = (error: unknown) =>
  error instanceof ApiError && error.status === 404;
