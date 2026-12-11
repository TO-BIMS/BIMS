import { createInquiryRequestSchema } from './create-inquiry-request-schema';

const request = {
  name: '홍길동',
  email: 'a@example.com',
  type: 'CURRICULUM',
  courseId: null,
  content: '문의합니다',
  agreeInquiry: true,
  realEmailConfirmed: true,
};

describe('11번 CreateInquiryRequest', () => {
  it('courseId는 null 가능, Id 형식이어야 한다', () => {
    expect(createInquiryRequestSchema.safeParse(request).success).toBe(true);
    expect(
      createInquiryRequestSchema.safeParse({ ...request, courseId: '6751a1b2c3d4e5f6a7b8c9d0' })
        .success,
    ).toBe(true);
    expect(createInquiryRequestSchema.safeParse({ ...request, courseId: 'fe' }).success).toBe(
      false,
    );
  });

  it('내용 trim 후 1~1000자, type은 4개 값', () => {
    expect(
      createInquiryRequestSchema.safeParse({ ...request, content: 'a'.repeat(1001) }).success,
    ).toBe(false);
    expect(createInquiryRequestSchema.safeParse({ ...request, content: '   ' }).success).toBe(
      false,
    );
    expect(createInquiryRequestSchema.safeParse({ ...request, type: 'REFUND' }).success).toBe(
      false,
    );
  });
});
