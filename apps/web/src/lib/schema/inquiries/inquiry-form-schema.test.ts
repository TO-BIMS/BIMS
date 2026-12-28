import { inquiryFormSchema } from './inquiry-form-schema';

const values = {
  name: '홍길동',
  email: 'a@example.com',
  type: 'CURRICULUM',
  courseId: null,
  content: '문의합니다',
  agreeInquiry: true,
  emailCode: '123456',
};

describe('문의 폼 스키마', () => {
  it('필수 체크를 모두 하면 통과한다', () => {
    expect(inquiryFormSchema.safeParse(values).success).toBe(true);
  });

  it('동의를 체크하지 않으면 막는다', () => {
    const result = inquiryFormSchema.safeParse({ ...values, agreeInquiry: false });
    expect(result.error?.issues[0]?.message).toBe('필수 약관에 동의해 주세요.');
  });

  it('인증번호를 비우면 막는다', () => {
    const result = inquiryFormSchema.safeParse({ ...values, emailCode: '' });
    expect(result.error?.issues[0]?.message).toBe('인증번호 6자리를 입력해 주세요.');
  });
});
