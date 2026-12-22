import { idSchema, isoDateTimeSchema, storageKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminCmsPostListItemSchema } from './admin-cms-post-list-item-schema';

/** 09번 `AdminCmsPostDetail` */
export const adminCmsPostDetailSchema = adminCmsPostListItemSchema.extend({
  /** 에디터 로드용 표시 HTML */
  contentHtml: z.string(),
  imageKeys: z.array(storageKeySchema),
  thumbnailKey: storageKeySchema.nullable(),
  /** 편집 폼의 기수 선택값. NEWS는 null */
  cohortId: idSchema.nullable(),
  /** 비공개로 바꾼 시각. HIDDEN이 아니거나 기록이 없으면 null */
  hiddenAt: isoDateTimeSchema.nullable(),
  /** 미리보기의 NEW 뱃지. web 카드와 같은 규칙, 게시한 적 없는 NEWS는 true */
  isNew: z.boolean(),
});

export type AdminCmsPostDetail = z.infer<typeof adminCmsPostDetailSchema>;
