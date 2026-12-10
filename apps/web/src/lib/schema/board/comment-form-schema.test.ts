import { commentFormSchema } from './comment-form-schema';

describe('commentFormSchema (docs/specs/10 게시판 규칙)', () => {
  it('500자는 저장되고 501자는 실패한다', () => {
    expect(commentFormSchema.safeParse({ content: 'a'.repeat(500) }).success).toBe(true);
    expect(commentFormSchema.safeParse({ content: 'a'.repeat(501) }).success).toBe(false);
  });

  it('공백만 있으면 실패한다', () => {
    expect(commentFormSchema.safeParse({ content: '  \n ' }).success).toBe(false);
  });
});
