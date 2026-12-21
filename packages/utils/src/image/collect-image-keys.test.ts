import { describe, expect, it } from 'vitest';

import { collectImageKeys } from './collect-image-keys';

const BASE = 'https://cdn-dev.bims.kr';

describe('collectImageKeys', () => {
  it('본문에 남은 이미지의 키만, 중복 없이 고른다', () => {
    const html = `<p>글</p><img src="${BASE}/board/a.png"><p><img alt="" src="${BASE}/temp/b.webp"></p>`;
    expect(
      collectImageKeys(html, ['board/a.png', 'temp/b.webp', 'board/gone.png', 'board/a.png']),
    ).toEqual(['board/a.png', 'temp/b.webp']);
  });

  it('이미지가 없으면 빈 배열', () => {
    expect(collectImageKeys('<p>글</p>', ['board/a.png'])).toEqual([]);
  });

  it('키가 주소 끝과 정확히 맞아야 한다', () => {
    expect(collectImageKeys(`<img src="${BASE}/board/xa.png">`, ['a.png', 'board/a.png'])).toEqual(
      [],
    );
  });
});
