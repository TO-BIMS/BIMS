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

  it('내용·이름 실패 문구 (00·11번 2026-12-14)', () => {
    const message = (patch: object) =>
      createInquiryRequestSchema.safeParse({ ...request, ...patch }).error?.issues[0]?.message;
    expect(message({ content: '   ' })).toBe('문의 내용을 입력해 주세요.');
    expect(message({ content: 'a'.repeat(2001) })).toBe(
      '문의 내용은 2,000자 이내로 입력해 주세요.',
    );
    expect(message({ name: '가' })).toBe('이름은 2~20자로 입력해 주세요.');
    expect(message({ type: undefined })).toBe('문의 유형을 선택해 주세요.');
    expect(message({ email: '' })).toBe('이메일을 입력해 주세요.');
  });

  it('내용 trim 후 1~2000자, type은 4개 값', () => {
    expect(
      createInquiryRequestSchema.safeParse({ ...request, content: 'a'.repeat(2000) }).success,
    ).toBe(true);
    expect(
      createInquiryRequestSchema.safeParse({ ...request, content: 'a'.repeat(2001) }).success,
    ).toBe(false);
    expect(createInquiryRequestSchema.safeParse({ ...request, content: '   ' }).success).toBe(
      false,
    );
    expect(createInquiryRequestSchema.safeParse({ ...request, type: 'REFUND' }).success).toBe(
      false,
    );
  });
});
