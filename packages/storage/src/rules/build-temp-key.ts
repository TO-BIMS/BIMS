import { randomUUID } from 'node:crypto';

import type { UploadPurpose } from '@repo/db/schemas';

import { UPLOAD_RULES } from './upload-rules';

/** 업로드 직후 임시 키 `temp/<uuid>.<ext>`. 확장자는 사용자 파일 이름이 아니라 MIME으로 정한다 */
export const buildTempKey = (purpose: UploadPurpose, mime: string): string => {
  const extension = UPLOAD_RULES[purpose].extensionsByMime[mime]?.[0];
  if (!extension) {
    throw new Error(`[@repo/storage] ${purpose}에서 허용하지 않는 MIME입니다.`);
  }
  return `temp/${randomUUID()}.${extension}`;
};

/** 서버가 만든 임시 키 모양. 다른 경로·상위 경로(..)는 받지 않는다 */
export const TEMP_KEY_PATTERN = /^temp\/[0-9a-f-]{36}\.[a-z0-9]+$/;

/** temp 키 → 같은 파일 이름의 정식 경로 키 (예: temp/<uuid>.png → board/<uuid>.png) */
export const toPermanentKey = (tempKey: string, destPrefix: string): string =>
  `${destPrefix}${tempKey.slice('temp/'.length)}`;
