import DOMPurify from 'isomorphic-dompurify';

import { isBoardImageSrc } from '@/lib/utils/image';

import { filterPostStyle } from './filter-post-style';

// 게시판 에디터가 만드는 태그만 허용한다 (docs/specs/10)
// span은 글꼴·크기·색·배경색, p의 style은 정렬을 담는다. style 값은 filterPostStyle로 다시 거른다.
const ALLOWED_TAGS = ['p', 'br', 'strong', 'em', 'span', 'ul', 'ol', 'li', 'a', 'img'];
const ALLOWED_ATTR = ['href', 'target', 'rel', 'src', 'alt', 'style'];

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  // 직접 올린 이미지가 아니면(다른 사이트 주소 등) 이미지째 지운다
  if (node.tagName === 'IMG' && !isBoardImageSrc(node.getAttribute('src') ?? '')) {
    node.remove();
    return;
  }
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

/**
 * 게시글 본문 HTML sanitize.
 * SPEC: 10 원래는 서버가 저장 전에 sanitize한다. MockAPI 단계에는 서버가 없어 화면에 그릴 때 한다.
 * 실서버(Route Handler)가 생기면 저장 시점에도 이 함수를 쓴다.
 */
export const sanitizePostHtml = (html: string) =>
  DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR });
