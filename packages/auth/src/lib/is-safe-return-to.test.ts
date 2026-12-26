import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isSafeReturnTo } from './is-safe-return-to';

describe('isSafeReturnTo (03번)', () => {
  beforeEach(() => {
    vi.stubEnv('APP_BASE_URL', 'https://bims.kr');
    vi.stubEnv('QR_BASE_URL', 'https://qr.bims.kr');
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each(['/', '/board/write', '/board?page=2#top', '/invite/abc'])(
    '상대 경로 %s는 허용',
    (url) => {
      expect(isSafeReturnTo(url)).toBe(true);
    },
  );

  it.each(['https://bims.kr/mypage', 'https://qr.bims.kr/', 'https://qr.bims.kr/?x=1'])(
    'web·qr 출처 %s는 허용',
    (url) => {
      expect(isSafeReturnTo(url)).toBe(true);
    },
  );

  it.each([
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    '/\t/evil.com',
    'http://bims.kr/',
    'https://bims.kr.evil.com/',
    'https://admin.bims.kr/',
    'javascript:alert(1)',
    'board',
    '',
  ])('%j는 거부', (url) => {
    expect(isSafeReturnTo(url)).toBe(false);
  });

  it('APP_BASE_URL·QR_BASE_URL이 없으면(Preview) 상대 경로만 허용', () => {
    vi.stubEnv('APP_BASE_URL', '');
    vi.stubEnv('QR_BASE_URL', '');
    expect(isSafeReturnTo('/board')).toBe(true);
    expect(isSafeReturnTo('https://qr.bims.kr/')).toBe(false);
  });
});
