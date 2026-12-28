const PILL_BASE =
  'inline-flex h-46 items-center justify-center rounded-full text-15 leading-[18px] font-bold hover:opacity-90 md:h-52 md:text-16';

/** 알약 모양 링크 */
export const PILL_CLASS = {
  dark: `${PILL_BASE} bg-action-dark px-26 text-text-inverse md:px-37`,
  light: `${PILL_BASE} bg-bg-brand px-22 text-text-primary md:px-31`,
};
