import { ADMIN, AT, ID } from '../test-fixtures';
import { adminStudentDetailSchema } from './admin-student-detail-schema';
import { changeStudentStatusRequestSchema } from './change-student-status-request-schema';
import { dropStudentRequestSchema } from './drop-student-request-schema';
import { updateStudentRequestSchema } from './update-student-request-schema';

const detail = {
  id: ID,
  cohortId: ID,
  cohortName: 'FE 16기',
  name: '홍길동',
  email: 'a@example.com',
  status: 'ENROLLED',
  createdAt: AT,
  cohortBadge: 'FE 16',
  phone: null,
  gender: null,
  linkedAt: null,
  member: null,
  invite: { state: 'VALID', expiresAt: AT, emailFailed: false, code: 'secret' },
  drop: null,
  statusHistory: [{ from: 'ENROLLED', to: 'COMPLETED', by: ADMIN, at: AT, reason: null }],
  infoHistory: [{ field: 'phone', from: null, to: '01012345678', by: ADMIN, at: AT }],
  memos: [{ id: ID, content: '면담 예정', by: ADMIN, at: AT }],
};

describe('07번 수강생', () => {
  it('AdminStudentDetail: 연결된 계정이 없는 수강생 통과, 코드 문자열은 결과에 없다', () => {
    const parsed = adminStudentDetailSchema.parse(detail);
    expect(parsed.invite).not.toHaveProperty('code');
  });

  it('AdminStudentDetail: statusHistory.from은 필수(null 불가)', () => {
    const withNullFrom = {
      ...detail,
      statusHistory: [{ from: null, to: 'ENROLLED', by: ADMIN, at: AT, reason: null }],
    };
    expect(adminStudentDetailSchema.safeParse(withNullFrom).success).toBe(false);
  });

  it('UpdateStudentRequest: 하나 이상, phone null은 지움, 숫자만', () => {
    expect(updateStudentRequestSchema.safeParse({}).success).toBe(false);
    expect(updateStudentRequestSchema.parse({ phone: null })).toEqual({ phone: null });
    expect(updateStudentRequestSchema.parse({ phone: '010-1234-5678' })).toEqual({
      phone: '01012345678',
    });
  });

  it('ChangeStudentStatusRequest: DROPPED로는 바꿀 수 없다, 사유 0~200자', () => {
    expect(changeStudentStatusRequestSchema.safeParse({ to: 'ON_LEAVE' }).success).toBe(true);
    expect(changeStudentStatusRequestSchema.safeParse({ to: 'DROPPED' }).success).toBe(false);
    expect(
      changeStudentStatusRequestSchema.safeParse({ to: 'COMPLETED', reason: 'a'.repeat(201) })
        .success,
    ).toBe(false);
  });

  it('UpdateStudentRequest: 이름 실패 문구 (00번 2026-12-14)', () => {
    const message = (name: string) =>
      updateStudentRequestSchema.safeParse({ name }).error?.issues[0]?.message;
    expect(message(' ')).toBe('이름을 입력해 주세요.');
    expect(message('가'.repeat(21))).toBe('이름은 2~20자로 입력해 주세요.');
  });

  it('DropStudentRequest: 사유 trim 1~200자', () => {
    expect(dropStudentRequestSchema.safeParse({ type: 'DROP_OUT', reason: '  ' }).success).toBe(
      false,
    );
    expect(
      dropStudentRequestSchema.safeParse({ type: 'PRE_START', reason: '개인 사정' }).success,
    ).toBe(true);
  });
});
