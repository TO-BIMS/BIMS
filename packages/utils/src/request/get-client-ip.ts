/** 로컬 개발처럼 프록시 헤더가 없을 때 쓰는 고정값 (00번 "IP 얻기") */
export const LOCAL_CLIENT_IP = '127.0.0.1';

/**
 * 요청한 클라이언트의 IP (00번 "IP 얻기").
 * Vercel은 `x-forwarded-for`의 첫 값, 없으면 `x-real-ip`, 둘 다 없으면(로컬) 고정값.
 * Next.js 타입에 기대지 않도록 웹 표준 `Headers`를 받는다: `getClientIp(request.headers)`.
 */
export const getClientIp = (headers: Headers): string => {
  const forwardedFor = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwardedFor) {
    return forwardedFor;
  }
  const realIp = headers.get('x-real-ip')?.trim();
  return realIp || LOCAL_CLIENT_IP;
};
