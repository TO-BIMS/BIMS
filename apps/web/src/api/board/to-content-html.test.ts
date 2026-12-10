import { toContentHtml } from './to-content-html';

describe('toContentHtml', () => {
  it('HTML 본문은 그대로 둔다', () => {
    expect(toContentHtml('<p>안녕</p>', [])).toBe('<p>안녕</p>');
  });

  it('평문과 예전 images[]를 본문 HTML로 합친다', () => {
    expect(toContentHtml('첫 줄\n둘째 줄', ['data:image/jpeg;base64,AA'])).toBe(
      '<p>첫 줄</p><p>둘째 줄</p><p><img src="data:image/jpeg;base64,AA" alt=""></p>',
    );
  });
});
