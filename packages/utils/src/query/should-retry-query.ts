// SPEC: FE 가이드 3.2.1 PM 결정(2026-12-13) 재시도 판정은 @repo/utils shouldRetryQuery로 세 앱 공용

/** 에러에서 HTTP status를 구조로만 읽는다(객체이고 status가 숫자일 때). 없으면 undefined */
const readStatus = (error: unknown): number | undefined => {
  if (typeof error !== 'object' || error === null || !('status' in error)) return undefined;
  const { status } = error as { status: unknown };
  return typeof status === 'number' ? status : undefined;
};

/**
 * 조회(useQuery) 재시도 판정. QueryClient `queries.retry`에 그대로 넘긴다.
 * NETWORK_ERROR(status 0)·5xx일 때만 1번 재시도하고, 4xx·status 없는 에러는 재시도하지 않는다.
 */
export const shouldRetryQuery = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= 1) return false;
  const status = readStatus(error);
  if (status === undefined) return false;
  return status === 0 || status >= 500;
};
