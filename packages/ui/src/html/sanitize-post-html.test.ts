import DOMPurify from 'isomorphic-dompurify';

import { sanitizePostHtml } from './sanitize-post-html';

const R2 = 'https://cdn-dev.bims.kr';

describe('html utils', () => {
  beforeAll(() => vi.stubEnv('NEXT_PUBLIC_R2_PUBLIC_URL', R2));
  afterAll(() => vi.unstubAllEnvs());

  it('script·이벤트 속성·허용 안 된 태그를 지운다', () => {
    const dirty =
      '<p onclick="x()">글<script>alert(1)</script></p><h1>제목</h1><a href="javascript:alert(1)">링크</a>';
    const clean = sanitizePostHtml(dirty);
    expect(clean).not.toContain('script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('<h1>');
    expect(clean).not.toContain('javascript:');
  });

  it('링크에는 새 창 속성을, 우리 R2 이미지는 남긴다', () => {
    const clean = sanitizePostHtml(
      `<p><a href="https://example.com">a</a><img src="${R2}/board/a.jpg"></p>`,
    );
    expect(clean).toContain('rel="noopener noreferrer nofollow"');
    expect(clean).toContain(`src="${R2}/board/a.jpg"`);
  });

  it('허용한 서식 style은 남기고 나머지 style은 지운다', () => {
    const clean = sanitizePostHtml(
      '<p style="text-align: center; position: fixed"><span style="color: #b91c1c; background-image: url(x)">빨강</span></p><span style="position:absolute">x</span>',
    );
    expect(clean).toBe(
      '<p style="text-align: center"><span style="color: #b91c1c">빨강</span></p><span>x</span>',
    );
  });

  it('다른 사이트 주소 이미지는 지우고 직접 올린 이미지만 남긴다', () => {
    const clean = sanitizePostHtml(
      `<p><img src="https://example.com/a.png">글<img src="${R2}/temp/b.png"><img src="//cdn.example.com/b.gif"></p>`,
    );
    expect(clean).toBe(`<p>글<img src="${R2}/temp/b.png"></p>`);
  });

  it('삭제 이미지 span의 deleted-image 클래스만 남기고 다른 class는 지운다', () => {
    const clean = sanitizePostHtml(
      '<p class="x"><span class="deleted-image">삭제된 이미지입니다</span><span class="hidden">a</span></p>',
    );
    expect(clean).toBe(
      '<p><span class="deleted-image">삭제된 이미지입니다</span><span>a</span></p>',
    );
  });

  it('규칙을 전역에 남기지 않아 다른 sanitize(뉴스)의 이미지를 지우지 않는다', () => {
    sanitizePostHtml('<p>글</p>');
    const cmsImage = '<img src="https://cdn-dev.bims.kr/cms/a.webp">';
    expect(DOMPurify.sanitize(cmsImage)).toBe(cmsImage);
  });

  it('짝이 맞지 않는 글자가 있어도 오류 없이 정리한다', () => {
    expect(sanitizePostHtml('<p>\uDC00\uDC00</p>')).toBe('<p>\uFFFD\uFFFD</p>');
  });
});
