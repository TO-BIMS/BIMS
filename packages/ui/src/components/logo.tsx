import logoImage from '../assets/images/logo.png';

// Next.js는 객체를, Storybook(Vite)은 문자열을 주므로 둘 다 주소로 맞춘다(src/types/assets.d.ts)
const logoSrc = typeof logoImage === 'string' ? logoImage : logoImage.src;

/** T/O Camp 로고 (web·qr 공용, WEB-00·QR-01). 스크린리더는 "T/O Camp"로 읽는다 */
export const Logo = () => (
  <span className="inline-flex items-center gap-8 font-heebo text-20 leading-[28px] font-bold text-text-primary">
    {/* 76px 원본을 38px로 보여 고해상도 화면에서도 선명하게 한다. @repo/ui는 Next.js에 의존하지 않아 img를 쓴다 */}
    <img src={logoSrc} alt="" width={38} height={38} className="size-38" />
    <span aria-hidden="true">
      Camp <span className="text-action-primary">&lt;&gt;</span>
    </span>
    <span className="sr-only">T/O Camp</span>
  </span>
);
