import logoImage from '../assets/images/to-camp-logo.svg';

// Next.js는 객체를, Storybook(Vite)은 문자열을 주므로 둘 다 주소로 맞춘다(src/types/assets.d.ts)
const logoSrc = typeof logoImage === 'string' ? logoImage : logoImage.src;

/** T/O Camp 로고 (web·qr 공용, WEB-00·QR-01). 스크린리더는 "T/O Camp"로 읽는다 */
export const Logo = () => (
  <>
    {/* 일반 해상도 화면에서는 작은 곡선의 가장자리가 계단처럼 보여 살짝 부드럽게 한다 */}
    <img
      src={logoSrc}
      alt=""
      className="h-34 md:h-38 [@media(max-resolution:1.25dppx)]:blur-[0.45px]"
    />
    <span className="sr-only">T/O Camp</span>
  </>
);
