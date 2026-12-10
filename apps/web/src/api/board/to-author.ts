import type { Author } from '@/types';

import type { MockAuthorFields } from './mock-types';

export const toAuthor = (raw: MockAuthorFields): Author => ({
  id: String(raw.authorId),
  nickname: raw.authorNickname,
  badges: Array.isArray(raw.authorBadges) ? raw.authorBadges : [],
  withdrawn: Boolean(raw.authorWithdrawn),
  banned: Boolean(raw.authorBanned),
});
