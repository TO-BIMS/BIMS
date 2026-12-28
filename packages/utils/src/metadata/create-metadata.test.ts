import { describe, expect, it } from 'vitest';

import { createMetadata } from './create-metadata';

const base = { siteName: 'T/O Camp', isIndexable: true };

describe('createMetadata', () => {
  it('제목이 있으면 사이트 이름을 붙이고, 없으면 사이트 이름만 쓴다', () => {
    expect(createMetadata({ ...base, title: '뉴스' }).title).toBe('뉴스 | T/O Camp');
    expect(createMetadata(base).title).toBe('T/O Camp');
  });

  it('검색 노출과 제외를 robots로 바꾼다', () => {
    expect(createMetadata(base).robots).toEqual({ index: true, follow: true });
    expect(createMetadata({ ...base, isIndexable: false }).robots).toEqual({
      index: false,
      follow: false,
    });
  });

  it('설명이 있으면 주소와 이미지까지 공유 정보를 모두 채운다', () => {
    const image = { url: '/og.png', width: 1200, height: 630, alt: '로고' };
    const metadata = createMetadata({ ...base, title: '뉴스', description: '설명', image });
    expect(metadata).toEqual({
      title: '뉴스 | T/O Camp',
      description: '설명',
      openGraph: {
        type: 'website',
        url: './',
        locale: 'ko_KR',
        siteName: 'T/O Camp',
        title: '뉴스 | T/O Camp',
        description: '설명',
        images: [image],
      },
      robots: { index: true, follow: true },
    });
  });

  it('이미지는 주소만 넣을 수도 있다', () => {
    const metadata = createMetadata({ ...base, description: '설명', image: '/og.png' });
    expect(metadata.openGraph?.images).toEqual(['/og.png']);
  });

  it('설명이 없으면 제목과 robots만 돌려준다', () => {
    expect(Object.keys(createMetadata({ ...base, image: '/og.png' }))).toEqual(['title', 'robots']);
  });
});
