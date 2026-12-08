import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge, validators } from 'tailwind-merge';

// 이 프로젝트는 text-16 같은 숫자 클래스를 font-size(px)로 쓴다.
// tailwind-merge 기본값은 text-<숫자>를 글자 색으로 보고 text-white 등을 지우므로 font-size로 등록한다.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: [validators.isNumber] }],
    },
  },
});

// 클래스 조합: 조건부 클래스(clsx) + Tailwind 충돌 정리(tailwind-merge)
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
