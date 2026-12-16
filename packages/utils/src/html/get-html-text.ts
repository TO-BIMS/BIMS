const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&amp;': '&',
};

/** 본문 HTML에서 태그를 빼고 &amp; 같은 문자를 되돌린 글자 (앞뒤 공백 제외). DOM을 쓰지 않는다 */
export const getHtmlText = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&(nbsp|lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity] ?? entity)
    .trim();
