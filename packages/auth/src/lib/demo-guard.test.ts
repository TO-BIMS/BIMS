import { describe, expect, it } from 'vitest';

import { isDemoSelfLockedRequest } from './demo-guard';

describe('isDemoSelfLockedRequest', () => {
  it.each(['/change-password', '/change-email', '/delete-user', '/unlink-account'])(
    '%s는 막는다',
    (path) => {
      expect(isDemoSelfLockedRequest(path, {})).toBe(true);
    },
  );

  it('/update-user는 email이 있을 때만 막는다', () => {
    expect(isDemoSelfLockedRequest('/update-user', { email: 'x@example.com' })).toBe(true);
    expect(isDemoSelfLockedRequest('/update-user', { name: '새닉네임' })).toBe(false);
    expect(isDemoSelfLockedRequest('/update-user', undefined)).toBe(false);
  });

  it('로그인·세션 조회는 막지 않는다', () => {
    expect(isDemoSelfLockedRequest('/sign-in/email', {})).toBe(false);
    expect(isDemoSelfLockedRequest('/get-session', undefined)).toBe(false);
  });
});
