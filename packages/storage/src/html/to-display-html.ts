import { replaceImageKeysWithUrls } from '@repo/utils';

import { readStorageEnv } from '../config/read-storage-env';

/**
 * 표시용 본문 HTML (12번): 키를 공개 주소로 되돌린다. 화면 표시와 에디터 로드에 쓴다.
 * isDeleted(key)가 true인 이미지(작성자 탈퇴 등)는 "삭제된 이미지" 안내 자리로 바꾼다(10번).
 */
export const toDisplayHtml = (html: string, isDeleted?: (key: string) => boolean) =>
  replaceImageKeysWithUrls(html, readStorageEnv().publicUrl, isDeleted);
