import { ADMIN, AT, ID } from '../test-fixtures';
import { adminApplicationDetailSchema } from './admin-application-detail-schema';
import { applicationListQuerySchema } from './application-list-query-schema';
import { cancelAcceptanceRequestSchema } from './cancel-acceptance-schemas';

const item = {
  id: ID,
  cohortId: ID,
  cohortName: 'FE 17기',
  cohortBadge: 'FE 17',
  name: '홍길동',
  email: 'a@example.com',
  status: 'CONFIRMED',
  hasPortfolio: true,
  hasEssay: false,
  createdAt: AT,
  decidedAt: AT,
  invite: null,
};

describe('05번 admin', () => {
  it('AdminApplicationDetail: 포트폴리오 DELETED, 미처리는 null', () => {
    expect(
      adminApplicationDetailSchema.safeParse({
        ...item,
        essay: null,
        portfolio: {
          fileName: 'a.pdf',
          size: 10,
          mime: 'application/pdf',
          state: 'DELETED',
          deleteError: null,
        },
        reviewedBy: ADMIN,
        reviewedAt: AT,
        decidedBy: ADMIN,
        confirmedAt: AT,
        studentId: ID,
        inviteExpiredAts: [AT],
        cancel: null,
      }).success,
    ).toBe(true);
    expect(
      adminApplicationDetailSchema.safeParse({
        ...item,
        decidedAt: null,
        essay: null,
        portfolio: null,
        reviewedBy: null,
        reviewedAt: null,
        decidedBy: null,
        confirmedAt: null,
        studentId: null,
        inviteExpiredAts: [],
        cancel: null,
      }).success,
    ).toBe(true);
  });

  it('CancelAcceptanceRequest: 구분은 필수, 메모는 trim 0~200자', () => {
    expect(cancelAcceptanceRequestSchema.safeParse({}).success).toBe(false);
    expect(cancelAcceptanceRequestSchema.parse({ type: 'DECLINED', memo: ' 취업 ' }).memo).toBe(
      '취업',
    );
    const memoOf = (length: number) =>
      cancelAcceptanceRequestSchema.safeParse({ type: 'NO_RESPONSE', memo: '가'.repeat(length) });
    expect(memoOf(200).success).toBe(true);
    expect(memoOf(201).success).toBe(false);
  });

  it('ApplicationListQuery: 빈 q는 없는 것으로, status enum', () => {
    expect(applicationListQuerySchema.parse({ q: '' })).toEqual({
      page: 1,
      limit: 20,
      q: undefined,
    });
    expect(applicationListQuerySchema.safeParse({ status: 'REVIEWING' }).success).toBe(true);
    expect(applicationListQuerySchema.safeParse({ status: 'PENDING' }).success).toBe(false);
  });
});
