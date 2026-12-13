import { ADMIN, AT, ID } from '../test-fixtures';
import { replyInquiryRequestSchema } from './reply-inquiry-request-schema';
import { replyInquiryResponseSchema } from './reply-inquiry-response-schema';

describe('11번 admin 문의', () => {
  it('ReplyInquiryRequest: trim 1~5,000자', () => {
    expect(replyInquiryRequestSchema.safeParse({ body: ' ' }).success).toBe(false);
    expect(replyInquiryRequestSchema.safeParse({ body: 'a'.repeat(5000) }).success).toBe(true);
    expect(replyInquiryRequestSchema.safeParse({ body: 'a'.repeat(5001) }).success).toBe(false);
  });

  it('ReplyInquiryResponse: 접수 이력 by null, email 결과', () => {
    expect(
      replyInquiryResponseSchema.safeParse({
        inquiry: {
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
          statusHistory: [{ from: null, to: 'OPEN', by: null, at: AT }],
          reply: { body: '답변', sentBy: ADMIN, sentAt: AT },
        },
        email: 'SKIPPED_NO_KEY',
      }).success,
    ).toBe(true);
  });
});
