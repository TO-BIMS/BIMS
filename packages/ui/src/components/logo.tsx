import bimsWhiteLogo from '../assets/images/to-bims-logo-white.svg';
import bimsLogo from '../assets/images/to-bims-logo.svg';
import campLogo from '../assets/images/to-camp-logo.svg';
import markImage from '../assets/images/to-mark.svg';

/** T/O 마크 주소. img로 그릴 수 없는 곳(출결 QR 가운데, QR-01)에서 쓴다 */
export const LOGO_MARK_SRC = typeof markImage === 'string' ? markImage : markImage.src;

const LOGOS = {
  camp: { image: campLogo, name: 'T/O Camp' },
  bims: { image: bimsLogo, name: 'T/O BIMS' },
  'bims-white': { image: bimsWhiteLogo, name: 'T/O BIMS' },
};

export type LogoProps = {
  /** camp: web·qr, bims: admin, bims-white: admin의 어두운 배경 */
  brand?: keyof typeof LOGOS;
};

/** 서비스 로고 (WEB-00·QR-01·ADM-00·01). 스크린리더는 이름으로 읽는다 */
export const Logo = ({ brand = 'camp' }: LogoProps) => {
  const { image, name } = LOGOS[brand];

  return (
    <>
      {/* 일반 해상도 화면에서는 작은 곡선의 가장자리가 계단처럼 보여 살짝 부드럽게 한다 */}
      <img
        // Next.js는 객체를, Storybook(Vite)은 문자열을 주므로 둘 다 주소로 맞춘다(src/types/assets.d.ts)
        src={typeof image === 'string' ? image : image.src}
        alt=""
        className="h-34 md:h-38 [@media(max-resolution:1.25dppx)]:blur-[0.45px]"
      />
      <span className="sr-only">{name}</span>
    </>
  );
};
