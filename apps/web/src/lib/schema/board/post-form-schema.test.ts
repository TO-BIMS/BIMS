import { BOARD_IMAGE_COUNT_MESSAGE } from '@/lib/constants';

import { postFormSchema } from './post-form-schemas';

const img = '<img src="data:image/jpeg;base64,AAAA" alt="">';

describe('postFormSchema (docs/specs/10 게시판 규칙)', () => {
  it('제목은 앞뒤 공백을 빼고 1~100자', () => {
    expect(postFormSchema.safeParse({ title: '   ', contentHtml: '<p>본문</p>' }).success).toBe(
      false,
    );
    expect(
      postFormSchema.safeParse({ title: 'a'.repeat(100), contentHtml: '<p>본문</p>' }).success,
    ).toBe(true);
    expect(
      postFormSchema.safeParse({ title: 'a'.repeat(101), contentHtml: '<p>본문</p>' }).success,
    ).toBe(false);
  });

  it('본문은 HTML 태그를 뺀 글자 수로 1~10,000자', () => {
    expect(postFormSchema.safeParse({ title: '제목', contentHtml: '<p></p>' }).success).toBe(false);
    const max = `<p><strong>${'가'.repeat(10_000)}</strong></p>`;
    expect(postFormSchema.safeParse({ title: '제목', contentHtml: max }).success).toBe(true);
    const over = `<p>${'가'.repeat(10_001)}</p>`;
    expect(postFormSchema.safeParse({ title: '제목', contentHtml: over }).success).toBe(false);
  });

  it('이미지는 5장까지, 6장이면 명세 문구로 실패', () => {
    const five = `<p>본문</p>${img.repeat(5)}`;
    expect(postFormSchema.safeParse({ title: '제목', contentHtml: five }).success).toBe(true);

    const six = `<p>본문</p>${img.repeat(6)}`;
    const result = postFormSchema.safeParse({ title: '제목', contentHtml: six });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toContain(BOARD_IMAGE_COUNT_MESSAGE);
  });
});
