import { describe, expect, it } from 'vitest';

import { demoLockedTargetId, isDemoSelfLockedRequest } from './demo-guard';

describe('isDemoSelfLockedRequest', () => {
  it.each(['/change-password', '/change-email', '/delete-user', '/unlink-account'])(
    '%s는 막는다',
    (path) => {
      expect(isDemoSelfLockedRequest(path, {})).toBe(true);
    },
  );

  it('/update-user는 email이 있을 때만 막는다', () => {
    expect(isDemoSelfLockedRequest('/update-user', { email: 'x@example.com' })).toBe(true);
    expect(isDemoSelfLockedRequest('/update-user', { name: '이름' })).toBe(false);
  });
});

describe('demoLockedTargetId', () => {
  it.each([
    '/admin/set-user-password',
    '/admin/remove-user',
    '/admin/set-role',
    '/admin/ban-user',
    '/admin/update-user',
  ])('%s는 대상 userId를 돌려준다', (path) => {
    expect(demoLockedTargetId(path, { userId: 'abc' })).toBe('abc');
  });

  it('대상 경로가 아니거나 userId가 없으면 null', () => {
    expect(demoLockedTargetId('/admin/list-users', { userId: 'abc' })).toBeNull();
    expect(demoLockedTargetId('/admin/unban-user', { userId: 'abc' })).toBeNull();
    expect(demoLockedTargetId('/admin/set-role', {})).toBeNull();
    expect(demoLockedTargetId('/admin/set-role', undefined)).toBeNull();
  });
});
