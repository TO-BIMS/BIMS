import { isBoardImageSrc } from './is-board-image-src';

const BASE = 'https://cdn-dev.bims.kr';

describe('isBoardImageSrc', () => {
  it('R2 공개 주소의 temp·board·seed 이미지(jpg·png·webp·gif)는 허용한다', () => {
    expect(isBoardImageSrc(`${BASE}/temp/a1b2.jpg`, BASE)).toBe(true);
    expect(isBoardImageSrc(`${BASE}/board/0f8e-12.png`, BASE)).toBe(true);
    expect(isBoardImageSrc(`${BASE}/board/x.webp`, BASE)).toBe(true);
    expect(isBoardImageSrc(`${BASE}/seed/x.gif`, BASE)).toBe(true);
  });

  it('다른 사이트 주소, 다른 경로, 허용하지 않은 형식, data URL은 막는다', () => {
    expect(isBoardImageSrc('https://example.com/board/a.png', BASE)).toBe(false);
    expect(isBoardImageSrc(`${BASE}.evil.com/board/a.png`, BASE)).toBe(false);
    expect(isBoardImageSrc(`${BASE}/profile/a.png`, BASE)).toBe(false);
    expect(isBoardImageSrc(`${BASE}/board/a.svg`, BASE)).toBe(false);
    expect(isBoardImageSrc(`${BASE}/board/../a.png`, BASE)).toBe(false);
    expect(isBoardImageSrc('data:image/png;base64,iVBOR', BASE)).toBe(false);
    expect(isBoardImageSrc('', BASE)).toBe(false);
  });

  it('공개 주소 설정이 없으면 모두 막는다', () => {
    expect(isBoardImageSrc(`${BASE}/board/a.png`, '')).toBe(false);
  });
});
