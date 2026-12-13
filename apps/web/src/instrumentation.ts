import * as Sentry from '@sentry/nextjs';

export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }

  // 서버 쪽 MSW: NEXT_PUBLIC_API_MOCKING=enabled + 개발 모드에서만 켠다.
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NODE_ENV === 'development' &&
    process.env.NEXT_PUBLIC_API_MOCKING === 'enabled'
  ) {
    const { server } = await import('./mocks/server');
    server.listen({ onUnhandledFrame: 'bypass' });
  }
};

// 서버 컴포넌트·Route Handler·proxy에서 난 에러를 보낸다.
export const onRequestError = Sentry.captureRequestError;
