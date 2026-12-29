import DOMPurify from 'isomorphic-dompurify';

import { filterPostStyle } from '../lib/filter-post-style';
import { isBoardImageSrc } from '../lib/is-board-image-src';

// 게시판 에디터가 만드는 태그만 허용한다 (docs/specs/10)
// span은 글꼴·크기·색·배경색, p의 style은 정렬을 담는다. style 값은 filterPostStyle로 다시 거른다.
const ALLOWED_TAGS = ['p', 'br', 'strong', 'em', 'span', 'ul', 'ol', 'li', 'a', 'img'];
const ALLOWED_ATTR = ['href', 'target', 'rel', 'src', 'alt', 'style', 'class'];
// SPEC: 12 toDisplayHtml의 삭제 이미지 span 클래스만 남긴다. 그 밖의 class는 지운다.
const ALLOWED_SPAN_CLASS = 'deleted-image';

// SPEC: 10 PM 결정(2026-12-23) 게시글 본문 sanitize는 web과 admin이 @repo/ui/html의 이 함수를 같이 쓴다
const cleanAttributes = (node: Element) => {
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
};

/**
 * 게시글 본문 HTML sanitize. web 게시판과 admin 게시글 본문 화면이 같이 쓴다.
 * 서버(10번)가 저장 전에 sanitize하고(개발 중에는 MSW 핸들러), 화면도 그릴 때 한 번 더 거른다.
 */
export const sanitizePostHtml = (html: string) => {
  // DOMPurify 훅은 전역이라, 켜 두면 admin의 뉴스 sanitize가 cms/ 이미지를 지운다
  DOMPurify.addHook('afterSanitizeAttributes', cleanAttributes);
  try {
    // 짝이 맞지 않는 서로게이트가 있으면 parse5 오류로 본문이 통째로 비워진다 (GHSA-wp8c-jm64-5g84)
    return DOMPurify.sanitize(html.toWellFormed(), { ALLOWED_TAGS, ALLOWED_ATTR });
  } finally {
    DOMPurify.removeHook('afterSanitizeAttributes', cleanAttributes);
  }
};
