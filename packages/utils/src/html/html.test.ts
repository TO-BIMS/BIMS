import { describe, expect, it } from 'vitest';

import { countHtmlImages } from './count-html-images';
import { getHtmlText } from './get-html-text';
import { getHtmlTextLength } from './get-html-text-length';
import { DELETED_IMAGE_HTML, replaceImageKeysWithUrls } from './replace-image-keys-with-urls';
import { replaceImageUrlsWithKeys } from './replace-image-urls-with-keys';

const BASE = 'https://cdn-dev.bims.kr';

describe('replaceImageUrlsWithKeys (toStorageHtml)', () => {
  it('공개 주소를 키로 바꿔 DB에 https:// 이미지 값이 남지 않는다', () => {
    const html = `<p>글</p><img src="${BASE}/board/a.png" alt="a"><img alt="" src="${BASE}/seed/b.webp">`;
    const stored = replaceImageUrlsWithKeys(html, BASE);
    expect(stored).toBe('<p>글</p><img src="board/a.png" alt="a"><img alt="" src="seed/b.webp">');
    expect(stored).not.toContain('https://');
  });

  it('keyMap으로 temp 키를 정식 키로 바꾼다', () => {
    const html = `<img src="${BASE}/temp/x.png">`;
    expect(replaceImageUrlsWithKeys(html, BASE, { 'temp/x.png': 'board/x.png' })).toBe(
      '<img src="board/x.png">',
    );
  });

  it('다른 사이트 주소와 이미지가 아닌 태그는 그대로 둔다', () => {
    const html = `<a href="${BASE}/board/a.png">링크</a><img src="https://example.com/a.png">`;
    expect(replaceImageUrlsWithKeys(html, BASE)).toBe(html);
    expect(replaceImageUrlsWithKeys(`<img src="${BASE}.evil.com/a.png">`, BASE)).toBe(
      `<img src="${BASE}.evil.com/a.png">`,
    );
  });

  it('공개 주소 설정이 없으면 바꾸지 않는다', () => {
    expect(replaceImageUrlsWithKeys('<img src="/board/a.png">', '')).toBe(
      '<img src="/board/a.png">',
    );
  });
});

describe('replaceImageKeysWithUrls (toDisplayHtml)', () => {
  it('키를 공개 주소로 되돌린다 (왕복)', () => {
    const original = `<p><img src="${BASE}/board/a.png" alt="a"></p>`;
    expect(replaceImageKeysWithUrls(replaceImageUrlsWithKeys(original, BASE), BASE)).toBe(original);
  });

  it('삭제된 이미지는 안내 자리로 바꾼다', () => {
    const html = '<p><img src="board/a.png"><img src="board/b.png"></p>';
    expect(replaceImageKeysWithUrls(html, BASE, (key) => key === 'board/a.png')).toBe(
      `<p>${DELETED_IMAGE_HTML}<img src="${BASE}/board/b.png"></p>`,
    );
  });

  it('이미 전체 주소인 src는 그대로 둔다', () => {
    const html = '<img src="https://example.com/a.png"><img src="data:image/png;base64,AA">';
    expect(replaceImageKeysWithUrls(html, BASE)).toBe(html);
  });
});

describe('getHtmlText', () => {
  it('태그를 빼고 문자를 되돌린다. 되돌린 결과를 다시 풀지 않는다', () => {
    expect(getHtmlText('<p>a &amp; b&nbsp;</p>')).toBe('a & b');
    expect(getHtmlText('<p>&amp;lt;b&gt;</p>')).toBe('&lt;b>');
  });
});

describe('getHtmlTextLength', () => {
  it('태그를 빼고 글자 수를 센다', () => {
    expect(getHtmlTextLength('<p>안녕 <strong>하세요</strong></p>')).toBe(6);
    expect(getHtmlTextLength('<p>a &amp; b</p>')).toBe(5);
    expect(getHtmlTextLength('<p><img src="x"></p>')).toBe(0);
  });
});

describe('countHtmlImages', () => {
  it('이미지 수를 센다', () => {
    expect(countHtmlImages('<p><img src="a"><IMG src="b"></p>')).toBe(2);
  });
});
