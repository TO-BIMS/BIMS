import { countHtmlImages } from './count-html-images';
import { getHtmlTextLength } from './get-html-text-length';
import { plainTextToHtml } from './plain-text-to-html';
import { sanitizePostHtml } from './sanitize-post-html';

const R2 = 'https://cdn-dev.bims.kr';

describe('html utils', () => {
  beforeAll(() => vi.stubEnv('NEXT_PUBLIC_R2_PUBLIC_URL', R2));
  afterAll(() => vi.unstubAllEnvs());

  it('태그를 빼고 글자 수를 센다', () => {
    expect(getHtmlTextLength('<p>안녕 <strong>하세요</strong></p>')).toBe(6);
    expect(getHtmlTextLength('<p>a &amp; b</p>')).toBe(5);
    expect(getHtmlTextLength('<p><img src="x"></p>')).toBe(0);
  });

  it('이미지 수를 센다', () => {
    expect(countHtmlImages('<p><img src="a"><IMG src="b"></p>')).toBe(2);
  });

  it('평문은 이스케이프해 문단으로 감싼다', () => {
    expect(plainTextToHtml('a<b>\nc')).toBe('<p>a&lt;b&gt;</p><p>c</p>');
  });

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
      '<p style="text-align: center; position: fixed"><span style="color: #dc2626; background-image: url(x)">빨강</span></p><span style="position:absolute">x</span>',
    );
    expect(clean).toBe(
      '<p style="text-align: center"><span style="color: #dc2626">빨강</span></p><span>x</span>',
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
});
