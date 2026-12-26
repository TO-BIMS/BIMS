/** web 로그인 주소. 로그인하면 qr로 돌아온다. APP_BASE_URL이 없는 Preview는 보낼 곳이 없어 null */
export const getLoginUrl = () => {
  const webUrl = process.env.APP_BASE_URL;
  if (!webUrl) return null;

  const url = new URL('/login', webUrl);
  if (process.env.QR_BASE_URL) url.searchParams.set('returnTo', process.env.QR_BASE_URL);
  return url.href;
};
