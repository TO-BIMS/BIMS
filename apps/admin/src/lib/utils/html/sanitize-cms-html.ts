import { filterPostStyle } from '@repo/ui';
import DOMPurify from 'isomorphic-dompurify';

// 게시판 서식 + 제목(H2·H3)·인용 (docs/specs/09 "에디터")
const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'em',
  'span',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'h2',
  'h3',
  'blockquote',
];
const ALLOWED_ATTR = ['href', 'target', 'rel', 'src', 'alt', 'style'];

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  const style = node.getAttribute('style');
  if (style !== null) {
    const filtered = filterPostStyle(style);
    if (filtered) node.setAttribute('style', filtered);
    else node.removeAttribute('style');
  }
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer nofollow');
  }
});

/** 뉴스·인터뷰 본문 HTML sanitize. 직접 올린 이미지인지는 저장할 때 saveCmsImages가 확인한다 */
export const sanitizeCmsHtml = (html: string) =>
  // 짝이 맞지 않는 서로게이트가 있으면 parse5 오류로 본문이 통째로 비워진다 (GHSA-wp8c-jm64-5g84)
  DOMPurify.sanitize(html.toWellFormed(), { ALLOWED_TAGS, ALLOWED_ATTR });
