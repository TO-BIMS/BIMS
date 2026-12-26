// @vitest-environment node
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { config, proxy } from './proxy';

const isMatched = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });
const locationWith = (cookie?: string) => {
  const request = new NextRequest('https://admin.test/cms/posts?type=NEWS', {
    headers: cookie ? { cookie } : {},
  });
  return proxy(request).headers.get('location');
};

describe('admin proxy (03번)', () => {
  it('로그인 화면·API·정적 파일을 뺀 모든 화면에 적용한다', () => {
    for (const url of ['/', '/attendance', '/cms/posts/new', '/login/other', '/apidocs']) {
      expect(isMatched(url), url).toBe(true);
    }
    for (const url of ['/login', '/api/banners', '/api/auth/sign-in/email', '/_next/static/a.js']) {
      expect(isMatched(url), url).toBe(false);
    }
    expect(isMatched('/favicon.ico')).toBe(false);
    // 로그인하지 않은 크롤러도 수집 금지 안내를 읽을 수 있어야 한다
    expect(isMatched('/robots.txt')).toBe(false);
    expect(isMatched('/robots.txt/other')).toBe(true);
  });

  it('쿠키가 없으면 returnTo 없이 로그인으로 보낸다', () => {
    expect(locationWith()).toBe('https://admin.test/login');
  });

  it('로컬 쿠키와 배포 환경의 __Secure- 쿠키가 있으면 통과시킨다', () => {
    expect(locationWith('admin.session_token=a')).toBeNull();
    expect(locationWith('__Secure-admin.session_token=a')).toBeNull();
  });

  it('회원 쿠키만 있으면 로그인으로 보낸다', () => {
    const cookie = 'web.session_token=a; __Secure-web.session_token=a';
    expect(locationWith(cookie)).toBe('https://admin.test/login');
  });
});
