import { replaceImageUrlsWithKeys } from '@repo/utils';

import { readStorageEnv } from '../config/read-storage-env';

/**
 * 저장용 본문 HTML (12번): sanitize한 뒤에 부른다. 이미지 공개 주소를 키로 바꾸고,
 * keyMap(commitUpload 결과 temp → 정식 키)이 있으면 정식 키로 바꾼다.
 */
export const toStorageHtml = (html: string, keyMap: Readonly<Record<string, string>> = {}) =>
  replaceImageUrlsWithKeys(html, readStorageEnv().publicUrl, keyMap);
