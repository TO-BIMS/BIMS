// SPEC: 10 PM 결정(2026-12-13) web·admin 공용(게시판·CMS 이미지 장수 검사)
/** 본문 HTML 안의 이미지 수 */
export const countHtmlImages = (html: string) => (html.match(/<img\b/gi) ?? []).length;
