import { sanitizeCmsHtml } from './sanitize-cms-html';
import { sanitizePostHtml } from './sanitize-post-html';

describe('sanitizeCmsHtml (09번)', () => {
  it('script·이벤트 속성·javascript 링크·허용 안 된 태그와 style을 지운다', () => {
    const clean = sanitizeCmsHtml(
      '<h1>큰 제목</h1><p onclick="x()" style="position: fixed">글<script>alert(1)</script></p><img src="cms/a.webp" onerror="x()"><a href="javascript:alert(1)">링크</a>',
    );
    expect(clean).not.toMatch(/script|onclick|onerror|<h1|position/);
    expect(clean).toContain('<img src="cms/a.webp">');
  });

  it('제목·인용과 에디터 서식은 남긴다', () => {
    const html =
      '<h2 style="text-align: center">제목</h2><h3>소제목</h3><blockquote><p><span style="color: #b91c1c">인용</span></p></blockquote>';
    expect(sanitizeCmsHtml(html)).toBe(html);
  });

  it('게시글을 정리한 뒤에도 뉴스 이미지(cms/, seed/)를 지우지 않는다', () => {
    sanitizePostHtml('<p>글</p>');
    const html =
      '<img src="https://cdn-dev.bims.kr/cms/a.webp"><img src="https://cdn-dev.bims.kr/seed/b.webp">';
    expect(sanitizeCmsHtml(html)).toBe(html);
  });

  it('짝이 맞지 않는 글자가 있어도 오류 없이 정리한다', () => {
    expect(sanitizeCmsHtml('<p>\uDC00\uDC00</p>')).toBe('<p>\uFFFD\uFFFD</p>');
  });
});
