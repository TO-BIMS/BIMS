import {
  findStyleOptionValue,
  RICH_TEXT_ALIGNMENTS,
  RICH_TEXT_BACKGROUND_COLORS,
  RICH_TEXT_COLORS,
  RICH_TEXT_FONT_FAMILIES,
  RICH_TEXT_FONT_SIZES,
  type RichTextStyleOption,
} from './rich-text-style-options';

const toOptions = (values: readonly string[]): RichTextStyleOption[] =>
  values.map((value) => ({ label: value, value }));

// 에디터 선택지에 있는 값만 허용한다. url(), expression() 같은 값은 선택지에 없으므로 모두 빠진다.
const ALLOWED_STYLES: Record<string, RichTextStyleOption[]> = {
  color: RICH_TEXT_COLORS,
  'background-color': RICH_TEXT_BACKGROUND_COLORS,
  'font-family': RICH_TEXT_FONT_FAMILIES,
  'font-size': RICH_TEXT_FONT_SIZES,
  'text-align': toOptions(RICH_TEXT_ALIGNMENTS),
};

// SPEC: 10 에디터 서식 전체 허용 확정(2026-12-13)
/** 게시판·CMS 본문 HTML의 style 속성에서 허용한 서식만 남긴다. 남는 것이 없으면 '' */
export const filterPostStyle = (style: string) =>
  style
    .split(';')
    .map((declaration) => {
      const colon = declaration.indexOf(':');
      if (colon < 0) return null;
      const property = declaration.slice(0, colon).trim().toLowerCase();
      const options = ALLOWED_STYLES[property];
      if (!options) return null;
      const value = findStyleOptionValue(options, declaration.slice(colon + 1));
      return value ? `${property}: ${value}` : null;
    })
    .filter((declaration): declaration is string => declaration !== null)
    .join('; ');
