import { isBoardImageSrc } from './is-board-image-src';

describe('isBoardImageSrc', () => {
  it('직접 올린 jpg·png·webp·gif data URL은 허용한다', () => {
    expect(isBoardImageSrc('data:image/jpeg;base64,/9j/AA==')).toBe(true);
    expect(isBoardImageSrc('data:image/png;base64,iVBOR+w/')).toBe(true);
    expect(isBoardImageSrc('data:image/webp;base64,UklGR')).toBe(true);
    expect(isBoardImageSrc('data:image/gif;base64,R0lGOD')).toBe(true);
  });

  it('다른 사이트 주소와 허용하지 않은 형식은 막는다', () => {
    expect(isBoardImageSrc('https://example.com/a.png')).toBe(false);
    expect(isBoardImageSrc('//cdn.example.com/a.png')).toBe(false);
    expect(isBoardImageSrc('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isBoardImageSrc('data:text/html;base64,PGgxPg==')).toBe(false);
    expect(isBoardImageSrc('')).toBe(false);
  });
});
