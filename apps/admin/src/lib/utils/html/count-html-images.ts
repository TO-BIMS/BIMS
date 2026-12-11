/** 본문 HTML 안의 이미지 수 */
export const countHtmlImages = (html: string) => (html.match(/<img\b/gi) ?? []).length;
