import { apiErrors } from '@repo/api';
import type { UploadPurpose, UploadRequest } from '@repo/db/schemas';

import { getFileExtension } from './get-file-extension';
import {
  PURPOSE_MISMATCH_MESSAGE,
  UPLOAD_ENDPOINT_PURPOSES,
  UPLOAD_RULES,
  type UploadEndpoint,
} from './upload-rules';

/**
 * 발급 단계 검사 (12번): 엔드포인트와 맞는 purpose → 형식(MIME과 확장자를 함께) → 크기.
 * 실패하면 400 VALIDATION_ERROR + fields.purpose|mime|size. 통과하면 그 purpose를 돌려준다.
 */
export const validateUploadRequest = (
  endpoint: UploadEndpoint,
  request: UploadRequest,
): UploadPurpose => {
  const allowed: readonly UploadPurpose[] = UPLOAD_ENDPOINT_PURPOSES[endpoint];
  if (!allowed.includes(request.purpose)) {
    throw apiErrors.validation({ purpose: PURPOSE_MISMATCH_MESSAGE });
  }
  const rule = UPLOAD_RULES[request.purpose];
  const extensions = rule.extensionsByMime[request.mime];
  if (!extensions?.includes(getFileExtension(request.fileName))) {
    throw apiErrors.validation({ mime: rule.messages.mime });
  }
  if (request.size > rule.maxBytes) {
    throw apiErrors.validation({ size: rule.messages.size });
  }
  return request.purpose;
};
