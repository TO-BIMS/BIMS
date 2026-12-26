import * as Sentry from '@sentry/nextjs';

import { deleteObjects } from './delete-objects';

/**
 * 정식 경로 이미지 삭제 + 실패 보고. 기록할 필드가 없는 곳(게시글·프로필)에서 쓴다.
 * 실패해도 throw하지 않고 Sentry에 개수만 보고한다(키·개인정보 없음). DB 저장(커밋) 뒤에 부른다.
 */
// SPEC: 10·12 PM 결정(2026-12-14) R2 삭제 실패는 응답을 바꾸지 않고 Sentry에 실패 키 개수만 보고
export const removeObjects = async (keys: readonly string[]): Promise<void> => {
  if (keys.length === 0) return;
  const { failed } = await deleteObjects(keys);
  if (failed.length > 0) {
    Sentry.captureMessage('R2 이미지 삭제 실패', {
      level: 'warning',
      extra: { count: failed.length },
    });
  }
};
