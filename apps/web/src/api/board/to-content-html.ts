import { escapeHtml, plainTextToHtml } from '@/lib/utils/html';

const HTML_START = /^\s*<(p|ul|ol|img|strong|em|a|br)\b/i;

/** MockAPI content(평문 또는 HTML)와 예전 images[]를 본문 HTML 하나로 합친다 */
export const toContentHtml = (content: string, images: string[] | null) => {
  const body = HTML_START.test(content) ? content : plainTextToHtml(content);
  const legacyImages = (Array.isArray(images) ? images : [])
    .map((src) => `<p><img src="${escapeHtml(src)}" alt=""></p>`)
    .join('');
  return body + legacyImages;
};
