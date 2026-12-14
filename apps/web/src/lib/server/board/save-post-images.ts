import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { getHtmlTextLength } from '@repo/utils';

import { commitUpload, toStorageHtml } from '@/lib/storage';
import { sanitizePostHtml } from '@/lib/utils/html';

const IMG_TAG = /<img\b[^>]*>/gi;
const SRC_ATTR = /\bsrc="([^"]*)"/i;

const srcOf = (tag: string) => SRC_ATTR.exec(tag)?.[1] ?? '';

/**
 * 글 저장용 본문·이미지 (10번 POST·PATCH, 12번 "업로드 흐름" 5단계).
 * sanitize → 본문과 imageKeys에 모두 있는 키만 남김 → temp/는 board/로 옮김 → toStorageHtml.
 * existingKeys: 수정 중인 글이 이미 가진 키. 그 밖의 board/·seed/ 키는 받지 않는다.
 */
// SPEC: 10 PM 결정(2026-12-14) imageKeys와 본문 <img>가 다르면 둘 다에 있는 키만 저장하고 본문에만 있는 <img>는 지운다.
// 이 글의 것이 아닌 board/·seed/ 키는 400 INVALID_UPLOAD (MSW와 같음)
export const savePostImages = async (
  rawHtml: string,
  requestedKeys: readonly string[],
  existingKeys: readonly string[] = [],
) => {
  const html = toStorageHtml(sanitizePostHtml(rawHtml));
  // sanitize로 위험한 태그만 있던 본문이 비면 빈 본문과 같다
  if (getHtmlTextLength(html) < 1) {
    throw apiErrors.validation({ contentHtml: '본문을 입력해 주세요.' });
  }
  const bodyKeys = new Set((html.match(IMG_TAG) ?? []).map(srcOf));

  const keys = [...new Set(requestedKeys)].filter((key) => bodyKeys.has(key));
  // 옮기기 전에 검사한다: 옮긴 뒤에 실패하면 board/ 파일이 어느 글에도 속하지 않고 남는다
  if (keys.some((key) => !key.startsWith('temp/') && !existingKeys.includes(key))) {
    throw new ApiError(400, 'INVALID_UPLOAD', '파일 업로드가 만료되었습니다. 다시 올려 주세요.');
  }
  const keyMap: Record<string, string> = {};
  for (const key of keys) {
    if (key.startsWith('temp/')) keyMap[key] = await commitUpload(key, 'BOARD');
  }
  const imageKeys = keys.map((key) => keyMap[key] ?? key);

  const contentHtml = html.replace(IMG_TAG, (tag) => {
    const key = keyMap[srcOf(tag)] ?? srcOf(tag);
    return imageKeys.includes(key) ? tag.replace(SRC_ATTR, `src="${key}"`) : '';
  });
  return { contentHtml, imageKeys };
};
