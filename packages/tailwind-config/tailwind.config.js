/** @type {import('tailwindcss').Config} */

// Tailwind v4 + JS 설정 (v3 방식). 같은 폴더의 shared-styles.css가 @config로 불러온다.
// 숫자 키를 px로 확장: h-100 = 100px (기본 rem 아님)
const px0_50 = { ...Array.from(Array(51)).map((_, i) => `${i}px`) };
const px0_300 = { ...Array.from(Array(301)).map((_, i) => `${i}px`) };
const px0_1920 = { ...Array.from(Array(1921)).map((_, i) => `${i}px`) };

export default {
  // content는 두지 않는다. v4는 앱 폴더를 자동으로 스캔하고, packages/ui는 shared-styles.css의 @source로 추가한다.
  theme: {
    extend: {
      borderWidth: px0_50,
      width: px0_1920,
      height: px0_1920,
      size: px0_1920,
      minWidth: px0_1920,
      maxWidth: px0_1920,
      minHeight: px0_1920,
      maxHeight: px0_1920,
      fontSize: px0_300,
      padding: px0_300,
      margin: px0_300,
      spacing: px0_300,
    },
    screens: {
      sm: '480px',
      md: '800px',
      lg: '1920px',
    },
  },
};
