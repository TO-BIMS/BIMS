import type { PostListItem } from '@/lib/schema/board';

import type { MockPost } from './mock-types';
import { toAuthor } from './to-author';
import { toIsoDate } from './to-iso-date';

/**
 * 10번 `PostListItem`.
 * SPEC: 10 MockAPI id는 24자 hex가 아니라 스키마 parse는 하지 않고 타입만 맞춘다.
 */
export const toPostListItem = (raw: MockPost): PostListItem => ({
  id: String(raw.id),
  title: raw.title,
  author: toAuthor(raw),
  commentCount: Number(raw.commentCount) || 0,
  createdAt: toIsoDate(raw.createdAt),
  // 필드가 비어 있는 예전 데이터는 수정되지 않은 것으로 본다
  updatedAt: toIsoDate(raw.updatedAt ?? raw.createdAt),
});
