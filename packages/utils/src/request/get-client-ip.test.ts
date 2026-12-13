import { describe, expect, it } from 'vitest';

import { getClientIp, LOCAL_CLIENT_IP } from './get-client-ip';

describe('getClientIp', () => {
  it('x-forwarded-for의 첫 값을 쓴다', () => {
    const headers = new Headers({
      'x-forwarded-for': ' 203.0.113.7 , 10.0.0.1',
      'x-real-ip': '10.0.0.2',
    });
    expect(getClientIp(headers)).toBe('203.0.113.7');
  });

  it('x-forwarded-for가 없으면 x-real-ip', () => {
    expect(getClientIp(new Headers({ 'x-real-ip': '198.51.100.3' }))).toBe('198.51.100.3');
  });

  it('x-forwarded-for가 비어 있으면 x-real-ip', () => {
    const headers = new Headers({ 'x-forwarded-for': ' ', 'x-real-ip': '198.51.100.3' });
    expect(getClientIp(headers)).toBe('198.51.100.3');
  });

  it('둘 다 없으면 로컬 고정값', () => {
    expect(getClientIp(new Headers())).toBe(LOCAL_CLIENT_IP);
  });
});
