import * as Sentry from '@sentry/nextjs';

export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
};

// 서버 컴포넌트·Route Handler·proxy에서 난 에러를 보낸다.
export const onRequestError = Sentry.captureRequestError;
