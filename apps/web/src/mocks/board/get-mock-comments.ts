import { isNotFoundError } from '@/api/core';
import type { BoardComment } from '@/lib/schema/board';
import { mockApiInstance } from '@/mocks/core';

import { compareByCreatedAt } from './compare-by-created-at';
import { getMockViewerId } from './get-mock-viewer-id';
import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';
import { toBoardComment } from './to-board-comment';

/** GET /api/board/posts/[id]/comments: 숨김을 뺀 글의 댓글 목록 (작성순) */
export const getMockComments = async (postId: string): Promise<BoardComment[]> => {
  try {
    const { data } = await mockApiInstance.get<MockComment[]>(COMMENTS_RESOURCE, {
      params: { postId, sortBy: 'createdAt', order: 'asc' },
    });
    const viewerId = getMockViewerId();
    return (
      data
        // MockAPI 필터는 부분 일치라서(postId=1 → 1, 10, 21…) 정확히 같은 것만 남긴다
        .filter((raw) => String(raw.postId) === postId && !raw.isHidden)
        .map((raw) => toBoardComment(raw, viewerId))
        .sort(compareByCreatedAt('asc'))
    );
  } catch (error) {
    // MockAPI는 필터 결과가 없으면 404를 준다
    if (isNotFoundError(error)) return [];
    throw error;
  }
};
