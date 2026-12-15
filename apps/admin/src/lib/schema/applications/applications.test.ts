import { ADMIN, AT, ID } from '../test-fixtures';
import { adminApplicationDetailSchema } from './admin-application-detail-schema';
import { applicationListQuerySchema } from './application-list-query-schema';

const item = {
  id: ID,
  cohortId: ID,
  cohortName: 'FE 17기',
  name: '홍길동',
  email: 'a@example.com',
  status: 'ACCEPTED',
  hasPortfolio: true,
  hasEssay: false,
  createdAt: AT,
  decidedAt: AT,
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
        studentId: ID,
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
        studentId: null,
      }).success,
    ).toBe(true);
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
