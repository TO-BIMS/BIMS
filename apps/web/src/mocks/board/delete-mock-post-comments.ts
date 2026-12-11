import { isNotFoundError } from '@/api/core';
import { mockApiInstance } from '@/mocks/core';

import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';

/**
 * 글에 달린 댓글을 숨김 여부와 관계없이 모두 지운다. 지우지 못한 댓글이 있어도 오류를 내지 않는다.
 * SPEC: 10 MockAPI 단계 전용. MockAPI는 글과 댓글이 따로 저장돼 글만 지우면 댓글이 남는다.
 * 실서버는 soft 삭제라 댓글을 지우지 않는다.
 */
export const deleteMockPostComments = async (postId: string): Promise<void> => {
  let comments: MockComment[];
  try {
    const { data } = await mockApiInstance.get<MockComment[]>(COMMENTS_RESOURCE, {
      params: { postId },
    });
    comments = data;
  } catch (error) {
    // MockAPI는 필터 결과가 없으면 404를 준다
    if (isNotFoundError(error)) return;
    throw error;
  }

  // MockAPI 필터는 부분 일치라서(postId=1 → 1, 10, 21…) 정확히 같은 글의 댓글만 지운다
  const targets = comments.filter((comment) => String(comment.postId) === postId);
  await Promise.allSettled(
    targets.map((comment) =>
      mockApiInstance.delete(`${COMMENTS_RESOURCE}/${encodeURIComponent(comment.id)}`),
    ),
  );
};
