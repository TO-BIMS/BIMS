import DOMPurify from 'isomorphic-dompurify';

import { isBoardImageSrc } from '@/lib/utils/image';

import { filterPostStyle } from './filter-post-style';

// 게시판 에디터가 만드는 태그만 허용한다 (docs/specs/10)
// span은 글꼴·크기·색·배경색, p의 style은 정렬을 담는다. style 값은 filterPostStyle로 다시 거른다.
const ALLOWED_TAGS = ['p', 'br', 'strong', 'em', 'span', 'ul', 'ol', 'li', 'a', 'img'];
const ALLOWED_ATTR = ['href', 'target', 'rel', 'src', 'alt', 'style', 'class'];
// SPEC: 12 toDisplayHtml의 삭제 이미지 span 클래스만 남긴다. 그 밖의 class는 지운다.
const ALLOWED_SPAN_CLASS = 'deleted-image';

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (
    node.hasAttribute('class') &&
    !(node.tagName === 'SPAN' && node.getAttribute('class') === ALLOWED_SPAN_CLASS)
  ) {
    node.removeAttribute('class');
  }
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
 * 서버(10번)가 저장 전에 sanitize하고(개발 중에는 MSW 핸들러), 화면도 그릴 때 한 번 더 거른다.
 */
export const sanitizePostHtml = (html: string) =>
  DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR });
