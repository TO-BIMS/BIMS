import { isCmsImageSrc } from './is-cms-image-src';

const BASE = 'https://cdn-dev.bims.kr';

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_R2_PUBLIC_URL', BASE);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('isCmsImageSrc', () => {
  it('R2 공개 주소의 temp·cms·seed 이미지(jpg·png·webp)는 허용한다', () => {
    expect(isCmsImageSrc(`${BASE}/temp/a1b2.jpg`)).toBe(true);
    expect(isCmsImageSrc(`${BASE}/cms/0f8e-12.png`)).toBe(true);
    expect(isCmsImageSrc(`${BASE}/seed/x.webp`)).toBe(true);
  });

  it('다른 사이트 주소는 막는다', () => {
    expect(isCmsImageSrc('https://example.com/cms/a.png')).toBe(false);
    expect(isCmsImageSrc(`${BASE}.evil.com/cms/a.png`)).toBe(false);
    expect(isCmsImageSrc('data:image/png;base64,iVBOR')).toBe(false);
    expect(isCmsImageSrc('')).toBe(false);
  });

  it('다른 경로와 허용하지 않은 형식은 막는다', () => {
    expect(isCmsImageSrc(`${BASE}/board/a.png`)).toBe(false);
    expect(isCmsImageSrc(`${BASE}/cms/../a.png`)).toBe(false);
    expect(isCmsImageSrc(`${BASE}/cms/a.gif`)).toBe(false);
    expect(isCmsImageSrc(`${BASE}/cms/a.svg`)).toBe(false);
  });

  it('공개 주소 설정이 없으면 모두 막는다', () => {
    vi.stubEnv('NEXT_PUBLIC_R2_PUBLIC_URL', '');
    expect(isCmsImageSrc(`${BASE}/cms/a.png`)).toBe(false);
    expect(isCmsImageSrc('/cms/a.png')).toBe(false);
  });
});
