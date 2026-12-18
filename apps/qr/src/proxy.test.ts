// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proxy } from './proxy';

describe('qr proxy (03번)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('쿠키가 없으면 qr 주소를 returnTo에 담아 web 로그인으로 보낸다', () => {
    vi.stubEnv('APP_BASE_URL', 'https://bims.test');
    const response = proxy(new NextRequest('https://qr.bims.test/'));
    const location = new URL(response.headers.get('location') ?? '');
    expect(location.origin + location.pathname).toBe('https://bims.test/login');
    expect(location.searchParams.get('returnTo')).toBe('https://qr.bims.test/');
  });

  it('세션 쿠키가 있거나 APP_BASE_URL이 없으면 통과시킨다', () => {
    vi.stubEnv('APP_BASE_URL', 'https://bims.test');
    const headers = { cookie: 'web.session_token=a' };
    const loggedIn = proxy(new NextRequest('https://qr.bims.test/', { headers }));
    expect(loggedIn.headers.get('location')).toBeNull();

    vi.stubEnv('APP_BASE_URL', '');
    const noWebUrl = proxy(new NextRequest('https://qr.bims.test/'));
    expect(noWebUrl.headers.get('location')).toBeNull();
  });
});
