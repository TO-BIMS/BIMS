// Sentry 공통 옵션 (client·server·edge). DSN은 production에만 등록하므로 그 외 환경에서는 아무것도 보내지 않는다.
// SPEC: dev-guide 17장 `sendDefaultPii: false` → SDK 11에서 dataCollection으로 바뀌어,
// 개인정보가 담길 수 있는 사용자·쿠키·요청 본문·쿼리·로컬 변수·DB 쿼리 값 수집을 모두 끈다.
export const sentryOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  // 로컬은 전부, 그 외는 10%만 trace를 보낸다.
  tracesSampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpBodies: [],
    urlQueryParams: false,
    stackFrameVariables: false,
    databaseQueryData: false,
  },
};
