// 상대 경로를 해석할 때만 쓰는 가짜 출처. 해석 결과가 이 출처를 벗어나면 다른 사이트로 가는 주소다.
const RELATIVE_BASE = 'https://relative.invalid';

const toOrigin = (url: string | undefined) => {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

/**
 * 로그인·회원가입 뒤 이동할 returnTo가 안전한지 (03번, 오픈 리다이렉트 방지).
 * 글자로 `//`만 막지 않고 주소를 해석한 뒤 출처를 비교한다: `/\evil.com`, `/<탭>/evil.com`도 막힌다.
 */
export const isSafeReturnTo = (url: string): boolean => {
  let parsed: URL;
  try {
    parsed = new URL(url, RELATIVE_BASE);
  } catch {
    return false;
  }
  if (url.startsWith('/')) return parsed.origin === RELATIVE_BASE;

  const allowed = [toOrigin(process.env.APP_BASE_URL), toOrigin(process.env.QR_BASE_URL)];
  return allowed.includes(parsed.origin);
};
