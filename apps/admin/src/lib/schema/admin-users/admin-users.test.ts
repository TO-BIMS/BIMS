import { AT, ID } from '../test-fixtures';
import { adminUserSchema } from './admin-user-schema';
import { createAdminUserRequestSchema } from './create-admin-user-request-schema';
import { setAdminPasswordRequestSchema } from './set-admin-password-request-schema';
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
    expect(
      createAdminUserRequestSchema.safeParse({ ...create, name: '김' }).error?.issues[0]?.message,
    ).toBe('이름은 2~20자로 입력해 주세요.');
    // 공용 emailInput 문구가 관리자 계정 생성에도 적용된다 (00번 2026-12-14)
    const emailMessage = (email: string) =>
      createAdminUserRequestSchema.safeParse({ ...create, email }).error?.issues[0]?.message;
    expect(emailMessage('')).toBe('이메일을 입력해 주세요.');
    expect(emailMessage('not-email')).toBe('올바른 이메일 주소를 입력해 주세요.');
  });

  it('UpdateAdminUserRequest: 하나 이상', () => {
    expect(updateAdminUserRequestSchema.safeParse({}).success).toBe(false);
    expect(updateAdminUserRequestSchema.safeParse({ active: false }).success).toBe(true);
    expect(updateAdminUserRequestSchema.safeParse({ role: 'super_admin' }).success).toBe(false);
  });

  it('SetAdminPasswordRequest: 관리자 비밀번호 규칙', () => {
    expect(setAdminPasswordRequestSchema.safeParse({ newPassword: 'Abcdefgh1!' }).success).toBe(
      true,
    );
    expect(setAdminPasswordRequestSchema.safeParse({ newPassword: 'abcdefgh1!' }).success).toBe(
      false,
    );
  });
});
