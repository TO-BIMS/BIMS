const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&amp;': '&',
};

/** HTML에서 태그를 빼고 글자만 남긴다. 화면·서버 어디서나 돌도록 DOM을 쓰지 않는다. */
export const getHtmlText = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&(nbsp|lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity] ?? entity);
