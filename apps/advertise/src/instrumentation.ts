// 서버 쪽 MSW: NEXT_PUBLIC_API_MOCKING=enabled + 개발 모드에서만 켠다.
export const register = async () => {
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NODE_ENV === 'development' &&
    process.env.NEXT_PUBLIC_API_MOCKING === 'enabled'
  ) {
    const { server } = await import('./mocks/server');
    server.listen({ onUnhandledFrame: 'bypass' });
  }
};
