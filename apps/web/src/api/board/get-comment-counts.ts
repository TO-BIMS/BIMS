import { isNotFoundError, mockApiInstance } from '@/api/core';

import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';
import { toComment } from './to-comment';

/**
 * 글별 실제 댓글 수(숨김 제외). 키는 글 id.
 * SPEC: 10 MockAPI 단계 전용. 글에 저장된 commentCount는 이 화면 밖에서 댓글이 바뀌면 어긋나므로
 * 목록에 보여 줄 때는 댓글을 직접 센다. 실서버는 서버가 센 값을 내려 준다.
 */
export const getCommentCounts = async (): Promise<Map<string, number>> => {
  try {
    const { data } = await mockApiInstance.get<MockComment[]>(COMMENTS_RESOURCE);
    return data
      .map(toComment)
      .filter((comment) => !comment.isHidden)
      .reduce(
        (acc, comment) => acc.set(comment.postId, (acc.get(comment.postId) ?? 0) + 1),
        new Map<string, number>(),
      );
  } catch (error) {
    // MockAPI는 데이터가 하나도 없으면 404를 준다
    if (isNotFoundError(error)) return new Map();
    throw error;
  }
};
