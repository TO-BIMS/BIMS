import { mockApiInstance } from '@/api/core';
import type { Author, Post, PostInput } from '@/types';

import type { MockPost } from './mock-types';
import { POSTS_RESOURCE } from './resources';
import { toMockAuthorFields } from './to-mock-author-fields';
import { toPost } from './to-post';

export const createPost = async (input: PostInput, author: Author): Promise<Post> => {
  // SPEC: 10 MockAPI에는 서버가 없어 시각을 브라우저에서 넣는다(안 넣으면 MockAPI가 임의 날짜를 넣는다).
  // 실서버에서는 서버 시각으로 정한다(AGENTS.md 절대 규칙).
  const now = new Date().toISOString();
  const payload: Omit<MockPost, 'id'> = {
    title: input.title,
    content: input.contentHtml,
    images: [],
    ...toMockAuthorFields(author),
    isHidden: false,
    commentCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  const { data } = await mockApiInstance.post<MockPost>(POSTS_RESOURCE, payload);
  return toPost(data);
};
