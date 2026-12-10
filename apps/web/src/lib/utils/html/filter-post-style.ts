import {
  findStyleOptionValue,
  RICH_TEXT_ALIGNMENTS,
  RICH_TEXT_BACKGROUND_COLORS,
  RICH_TEXT_COLORS,
  RICH_TEXT_FONT_FAMILIES,
  RICH_TEXT_FONT_SIZES,
  type RichTextStyleOption,
} from '@repo/ui';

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

/**
 * 게시글 HTML의 style 속성에서 허용한 서식만 남긴다. 남는 것이 없으면 ''.
 * SPEC: 10 명세는 굵게·기울임·목록·링크·이미지만 열지만, 사용자 결정(2026-12-10)으로
 * style로 저장되는 글꼴·글자 크기·글자 색·배경색·정렬을 추가했다. 명세 수정 필요.
 */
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
