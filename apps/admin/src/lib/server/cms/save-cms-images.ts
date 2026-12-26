import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { getHtmlTextLength } from '@repo/utils';

import type { CmsPostRequest } from '@/lib/schema/cms';
import { commitUpload, toStorageHtml } from '@/lib/storage';
import { sanitizeCmsHtml } from '@/lib/utils/html';

const IMG_TAG = /<img\b[^>]*>/gi;
const SRC_ATTR = /\bsrc="([^"]*)"/i;

const srcOf = (tag: string) => SRC_ATTR.exec(tag)?.[1] ?? '';

/**
 * 저장용 본문·썸네일 (09번, 12번 "업로드 흐름" 5단계). 규칙은 web 게시판의 savePostImages와 같다.
 * existingKeys: 수정 중인 글이 지금 쓰는 본문·썸네일 키
 */
// SPEC: 09 PM 결정(2026-12-16) 본문과 imageKeys 둘 다에 있는 키만 저장하고 나머지 <img>는 지운다.
// 본문·썸네일 모두 새 이미지(temp/)이거나 이 글이 지금 쓰는 키가 아니면 400 INVALID_UPLOAD
export const saveCmsImages = async (body: CmsPostRequest, existingKeys: readonly string[] = []) => {
  const { thumbnailKey } = body;
  const html = toStorageHtml(sanitizeCmsHtml(body.contentHtml));
  if (getHtmlTextLength(html) < 1) {
    throw apiErrors.validation({ contentHtml: '본문을 입력해 주세요.' });
  }
  const bodyKeys = new Set((html.match(IMG_TAG) ?? []).map(srcOf));
  const keys = [...new Set(body.imageKeys)].filter((key) => bodyKeys.has(key));

  const usedKeys = new Set(thumbnailKey ? [...keys, thumbnailKey] : keys);
  const newKeys = [...usedKeys].filter((key) => !existingKeys.includes(key));
  // 옮기기 전에 모두 검사한다: 옮긴 뒤에 실패하면 cms/ 파일이 어느 글에도 속하지 않고 남는다
  if (newKeys.some((key) => !key.startsWith('temp/'))) {
    throw new ApiError(400, 'INVALID_UPLOAD', '파일 업로드가 만료되었습니다. 다시 올려 주세요.');
  }
  const keyMap: Record<string, string> = {};
  for (const key of newKeys) {
    keyMap[key] = await commitUpload(key, key === thumbnailKey ? 'CMS_THUMBNAIL' : 'CMS_BODY');
  }

  const contentHtml = html.replace(IMG_TAG, (tag) => {
    const key = srcOf(tag);
    return keys.includes(key) ? tag.replace(SRC_ATTR, `src="${keyMap[key] ?? key}"`) : '';
  });
  return {
    contentHtml,
    imageKeys: keys.map((key) => keyMap[key] ?? key),
    thumbnailKey: thumbnailKey && (keyMap[thumbnailKey] ?? thumbnailKey),
  };
};
