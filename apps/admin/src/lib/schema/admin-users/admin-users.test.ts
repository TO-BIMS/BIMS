import { AT, ID } from '../test-fixtures';
import { adminUserSchema } from './admin-user-schema';
import { changeAdminPasswordRequestSchema } from './change-admin-password-request-schema';
import { createAdminUserRequestSchema } from './create-admin-user-request-schema';
import { updateAdminUserRequestSchema } from './update-admin-user-request-schema';

const create = {
  email: 'New@Example.com',
  name: '김관리',
  role: 'manager',
  tempPassword: 'Abcdefgh1!',
};

describe('02번 관리자 계정', () => {
  it('AdminUser: 정상 예시', () => {
    expect(
      adminUserSchema.safeParse({
        id: ID,
        email: 'a@example.com',
        name: '관리자',
        role: 'admin',
        isDemo: false,
        active: true,
        createdAt: AT,
      }).success,
    ).toBe(true);
  });

  it('CreateAdminUserRequest: super_admin은 만들 수 없다, 비밀번호 규칙', () => {
    expect(createAdminUserRequestSchema.parse(create).email).toBe('new@example.com');
    expect(createAdminUserRequestSchema.safeParse({ ...create, role: 'super_admin' }).success).toBe(
      false,
    );
    expect(
      createAdminUserRequestSchema.safeParse({ ...create, tempPassword: 'abcdefgh1' }).success,
    ).toBe(false);
    expect(createAdminUserRequestSchema.safeParse({ ...create, name: '김' }).success).toBe(false);
  });

  it('UpdateAdminUserRequest: 하나 이상', () => {
    expect(updateAdminUserRequestSchema.safeParse({}).success).toBe(false);
    expect(updateAdminUserRequestSchema.safeParse({ active: false }).success).toBe(true);
    expect(updateAdminUserRequestSchema.safeParse({ role: 'super_admin' }).success).toBe(false);
  });

  it('ChangeAdminPasswordRequest: 현재 비밀번호 1자 이상', () => {
    expect(
      changeAdminPasswordRequestSchema.safeParse({ currentPassword: '', newPassword: 'Abcdefgh1!' })
        .success,
    ).toBe(false);
    expect(
      changeAdminPasswordRequestSchema.safeParse({
        currentPassword: 'x',
        newPassword: 'Abcdefgh1!',
      }).success,
    ).toBe(true);
  });
});
