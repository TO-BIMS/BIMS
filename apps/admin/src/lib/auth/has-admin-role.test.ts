import { describe, expect, it } from 'vitest';

import { hasAdminRole } from './has-admin-role';

describe('hasAdminRole', () => {
  it('세 역할 모두 허용', () => {
    expect(hasAdminRole('super_admin')).toBe(true);
    expect(hasAdminRole('admin')).toBe(true);
    expect(hasAdminRole('manager')).toBe(true);
  });

  it('역할이 없거나 모르는 값이면 거부', () => {
    expect(hasAdminRole(undefined)).toBe(false);
    expect(hasAdminRole(null)).toBe(false);
    expect(hasAdminRole('user')).toBe(false);
  });
});
