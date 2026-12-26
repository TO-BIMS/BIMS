import { createPageMetadata } from './create-page-metadata';

afterEach(() => vi.unstubAllEnvs());

describe('web 페이지 메타', () => {
  it('노출 페이지도 운영에서만 검색에 노출한다', () => {
    const robotsIn = (env: string, isIndexable: boolean) => {
      vi.stubEnv('VERCEL_ENV', env);
      return createPageMetadata({ isIndexable }).robots;
    };
    expect(robotsIn('production', true)).toEqual({ index: true, follow: true });
    expect(robotsIn('production', false)).toEqual({ index: false, follow: false });
    expect(robotsIn('preview', true)).toEqual({ index: false, follow: false });
  });

  it('설명과 이미지가 비어 있으면 기본값을 쓴다', () => {
    const metadata = createPageMetadata({ description: '', imageUrl: null, isIndexable: true });
    expect(metadata.description).toContain('데모 부트캠프');
    expect(metadata.openGraph?.images).toHaveLength(1);
  });
});
