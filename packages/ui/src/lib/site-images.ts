import appleIcon from '../assets/images/apple-touch-icon.png';
import favicon from '../assets/images/favicon-32x32.png';
import ogImage from '../assets/images/og-image.png';
import { LOGO_MARK_SRC } from '../components/logo';

// Next.js는 객체를, Storybook(Vite)·Vitest는 문자열을 주므로 둘 다 주소로 맞춘다(src/types/assets.d.ts)
const toSrc = (image: string | { src: string }) => (typeof image === 'string' ? image : image.src);

/** 공유 미리보기 기본 이미지 (1200×630) */
export const OG_IMAGE_SRC = toSrc(ogImage);

/** 네 앱의 루트 layout이 metadata.icons에 넣는 탭 아이콘 */
export const SITE_ICONS = {
  icon: [
    { url: toSrc(favicon), sizes: '32x32', type: 'image/png' },
    { url: LOGO_MARK_SRC, type: 'image/svg+xml' },
  ],
  apple: toSrc(appleIcon),
};
