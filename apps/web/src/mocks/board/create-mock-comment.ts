import type { BoardComment, CommentRequest } from '@/lib/schema/board';
import { mockApiInstance } from '@/mocks/core';

import { getMockViewerId } from './get-mock-viewer-id';
import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';
import { toBoardComment } from './to-board-comment';
import { toMockAuthorFields } from './to-mock-author-fields';

/** POST /api/board/posts/[id]/comments → 201 BoardComment */
export const createMockComment = async (
  postId: string,
  request: CommentRequest,
): Promise<BoardComment> => {
  // SPEC: 10 MockAPI 단계라 시각을 브라우저에서 넣는다 (create-post.ts 참고)
  const now = new Date().toISOString();
  const payload: Omit<MockComment, 'id'> = {
    postId: Number(postId),
    content: request.content,
    ...toMockAuthorFields(),
    isHidden: false,
    createdAt: now,
    updatedAt: now,
  };
  const { data } = await mockApiInstance.post<MockComment>(COMMENTS_RESOURCE, payload);
  return toBoardComment(data, getMockViewerId());
};
