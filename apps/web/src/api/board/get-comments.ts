import { isNotFoundError, mockApiInstance } from '@/api/core';
import type { Comment } from '@/types';

import { compareByCreatedAt } from './compare-by-created-at';
import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';
import { toComment } from './to-comment';

/** 숨김을 뺀 글의 댓글 목록 (작성순) */
export const getComments = async (postId: string): Promise<Comment[]> => {
  try {
    const { data } = await mockApiInstance.get<MockComment[]>(COMMENTS_RESOURCE, {
      params: { postId, sortBy: 'createdAt', order: 'asc' },
    });
    return (
      data
        .map(toComment)
        // MockAPI 필터는 부분 일치라서(postId=1 → 1, 10, 21…) 정확히 같은 것만 남긴다
        .filter((comment) => comment.postId === postId && !comment.isHidden)
        .sort(compareByCreatedAt('asc'))
    );
  } catch (error) {
    // MockAPI는 필터 결과가 없으면 404를 준다
    if (isNotFoundError(error)) return [];
    throw error;
  }
};
