import type { Comment } from '@/types';

import type { MockComment } from './mock-types';
import { toAuthor } from './to-author';
import { toIsoDate } from './to-iso-date';

export const toComment = (raw: MockComment): Comment => ({
  id: String(raw.id),
  postId: String(raw.postId),
  content: raw.content,
  author: toAuthor(raw),
  isHidden: Boolean(raw.isHidden),
  createdAt: toIsoDate(raw.createdAt),
  // 필드가 비어 있는 예전 데이터는 수정되지 않은 것으로 본다
  updatedAt: toIsoDate(raw.updatedAt ?? raw.createdAt),
});
