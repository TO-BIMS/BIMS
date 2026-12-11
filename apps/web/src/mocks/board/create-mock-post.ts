import type { CreatePostRequest, PostIdResponse } from '@/lib/schema/board';
import { mockApiInstance } from '@/mocks/core';

import type { MockPost } from './mock-types';
import { POSTS_RESOURCE } from './resources';
import { toMockAuthorFields } from './to-mock-author-fields';

/** POST /api/board/posts → 201 { id } */
export const createMockPost = async (request: CreatePostRequest): Promise<PostIdResponse> => {
  // SPEC: 10 MockAPI에는 서버가 없어 시각을 브라우저에서 넣는다(안 넣으면 MockAPI가 임의 날짜를 넣는다).
  // 실서버에서는 서버 시각으로 정한다(AGENTS.md 절대 규칙).
  // SPEC: 10 R2(12번) 전이라 imageKeys는 저장하지 않는다. 이미지는 본문 HTML의 data URL로 들어 있다.
  const now = new Date().toISOString();
  const payload: Omit<MockPost, 'id'> = {
    title: request.title,
    content: request.contentHtml,
    images: [],
    ...toMockAuthorFields(),
    isHidden: false,
    commentCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  const { data } = await mockApiInstance.post<MockPost>(POSTS_RESOURCE, payload);
  return { id: String(data.id) };
};
