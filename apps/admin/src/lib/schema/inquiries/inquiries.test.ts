import { ADMIN, AT, ID } from '../test-fixtures';
import { replyInquiryRequestSchema } from './reply-inquiry-request-schema';
import { replyInquiryResponseSchema } from './reply-inquiry-response-schema';

describe('11번 admin 문의', () => {
  it('ReplyInquiryRequest: trim 1~5,000자, 실패 문구', () => {
    const message = (body: string) =>
      replyInquiryRequestSchema.safeParse({ body }).error?.issues[0]?.message;
    expect(message(' ')).toBe('답변 내용을 입력해 주세요.');
    expect(replyInquiryRequestSchema.safeParse({ body: 'a'.repeat(5000) }).success).toBe(true);
    expect(message('a'.repeat(5001))).toBe('답변 내용은 5,000자 이내로 입력해 주세요.');
  });

  const inquiry = {
    id: ID,
    name: '홍길동',
    email: 'a@example.com',
    type: 'ETC',
    course: null,
    status: 'ANSWERED',
    contentPreview: '문의',
    createdAt: AT,
    repliedAt: AT,
    content: '문의',
    statusHistory: [{ from: 'OPEN', to: 'ANSWERED', by: ADMIN, at: AT }],
    reply: { body: '답변', sentBy: ADMIN, sentAt: AT },
  };

  it('ReplyInquiryResponse: 관리자가 바꾼 상태 이력, email 결과', () => {
    const parsed = replyInquiryResponseSchema.safeParse({ inquiry, email: 'SKIPPED_NO_KEY' });
    expect(parsed.success).toBe(true);
  });

  it('statusHistory에는 접수 기록(from·by null)이 없다 (2026-12-16)', () => {
    const intake = { from: null, to: 'OPEN', by: null, at: AT };
    const parsed = replyInquiryResponseSchema.safeParse({
      inquiry: { ...inquiry, statusHistory: [intake] },
      email: 'SENT',
    });
    expect(parsed.success).toBe(false);
  });
});
