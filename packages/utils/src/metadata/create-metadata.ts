type MetadataInput = {
  siteName: string;
  /** 없으면 사이트 이름만 쓴다 */
  title?: string;
  /** 없으면 공유 정보(openGraph)도 넣지 않는다 */
  description?: string;
  /** 크기를 모르는 이미지(뉴스 썸네일 등)는 주소만 넣는다 */
  image?: string | { url: string; width: number; height: number; alt: string };
  isIndexable: boolean;
};

/**
 * 네 앱의 generateMetadata가 돌려줄 값. Next.js를 import하지 않으므로 타입은 각 앱에서 Metadata로 확인한다.
 * Next.js는 openGraph와 robots를 layout 값과 합치지 않고 통째로 바꿔서, 매번 모든 값을 채운다
 */
export const createMetadata = ({
  siteName,
  title,
  description,
  image,
  isIndexable,
}: MetadataInput) => {
  const fullTitle = title ? `${title} | ${siteName}` : siteName;
  const robots = { index: isIndexable, follow: isIndexable };
  if (!description) return { title: fullTitle, robots };

  return {
    title: fullTitle,
    description,
    openGraph: {
      type: 'website' as const,
      // Next.js가 metadataBase와 지금 경로로 전체 주소를 만든다
      url: './',
      locale: 'ko_KR',
      siteName,
      title: fullTitle,
      description,
      ...(image && { images: [image] }),
    },
    robots,
  };
};
