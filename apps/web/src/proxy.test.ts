// @vitest-environment node
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { config, proxy } from './proxy';

const isMatched = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });

describe('web proxy (03번)', () => {
  it('로그인이 필요한 경로에만 적용한다', () => {
    for (const url of ['/mypage', '/mypage/posts', '/board/write', '/board/abc/edit']) {
      expect(isMatched(url), url).toBe(true);
    }
    for (const url of ['/', '/board', '/board/abc', '/login', '/invite/abc', '/api/me']) {
      expect(isMatched(url), url).toBe(false);
    }
  });

  it('쿠키가 없으면 보던 주소를 returnTo에 담아 로그인으로 보낸다', () => {
    const response = proxy(new NextRequest('https://bims.test/board/abc/edit?x=1'));
    const location = new URL(response.headers.get('location') ?? '');
    expect(location.origin + location.pathname).toBe('https://bims.test/login');
    expect(location.searchParams.get('returnTo')).toBe('/board/abc/edit?x=1');
  });

  it('세션 쿠키가 있으면 통과시킨다', () => {
    const headers = { cookie: 'web.session_token=a' };
    const response = proxy(new NextRequest('https://bims.test/board/write', { headers }));
    expect(response.headers.get('location')).toBeNull();
  });
});
