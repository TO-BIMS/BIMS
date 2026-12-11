import type { BoardComment } from '@/lib/schema/board';

import { isMockAuthorMine } from './is-mock-author-mine';
import type { MockComment } from './mock-types';
import { toAuthor } from './to-author';
import { toIsoDate } from './to-iso-date';

/** 10번 `BoardComment`. MockAPI의 postId·isHidden은 목록 함수에서 거르고 결과에는 담지 않는다 */
export const toBoardComment = (raw: MockComment, viewerId: string | null): BoardComment => ({
  id: String(raw.id),
  content: raw.content,
  author: toAuthor(raw),
  isMine: isMockAuthorMine(raw, viewerId),
  createdAt: toIsoDate(raw.createdAt),
  // 필드가 비어 있는 예전 데이터는 수정되지 않은 것으로 본다
  updatedAt: toIsoDate(raw.updatedAt ?? raw.createdAt),
});
