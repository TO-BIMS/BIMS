import spriteImage from '../assets/sprite.svg';
import type { IconType } from '../lib/icon-types';

// Next.js는 객체를, Storybook(Vite)·Vitest는 문자열을 주므로 둘 다 주소로 맞춘다(src/types/assets.d.ts)
const spriteSrc = typeof spriteImage === 'string' ? spriteImage : spriteImage.src;

export type IconProps = {
  /** src/assets/icons/<type>.svg 파일 이름 */
  type: IconType;
  /** 크기(size-16 등)와 색(text-…) */
  className?: string;
};

/** 공용 아이콘. 스프라이트(src/assets/sprite.svg)의 symbol을 쓴다. 이름은 감싸는 버튼의 aria-label로 붙인다 */
export const Icon = ({ type, className }: IconProps) => (
  <svg aria-hidden="true" className={className}>
    <use href={`${spriteSrc}#${type}`} />
  </svg>
);
