import { mockApiInstance } from '@/api/core';
import type { Author, Comment } from '@/types';

import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';
import { toComment } from './to-comment';
import { toMockAuthorFields } from './to-mock-author-fields';

export const createComment = async (
  postId: string,
  content: string,
  author: Author,
): Promise<Comment> => {
  // SPEC: 10 MockAPI 단계라 시각을 브라우저에서 넣는다 (create-post.ts 참고)
  const now = new Date().toISOString();
  const payload: Omit<MockComment, 'id'> = {
    postId: Number(postId),
    content,
    ...toMockAuthorFields(author),
    isHidden: false,
    createdAt: now,
    updatedAt: now,
  };
  const { data } = await mockApiInstance.post<MockComment>(COMMENTS_RESOURCE, payload);
  return toComment(data);
};
