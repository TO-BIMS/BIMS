import { storageKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

import { postListItemSchema } from './post-list-item-schema';

/** 10번 `PostDetail` (GET /api/board/posts/[id]) */
export const postDetailSchema = postListItemSchema.extend({
  /** 표시용 HTML. 이미지 src는 PublicUrl(toDisplayHtml), 삭제된 이미지는 안내 자리로 바뀐 상태 */
  contentHtml: z.string(),
  /** 수정 화면에서 그대로 다시 보낸다 */
  imageKeys: z.array(storageKeySchema),
  /** 로그인 회원이 작성자면 true. 비로그인·탈퇴 작성자는 false */
  isMine: z.boolean(),
});

export type PostDetail = z.infer<typeof postDetailSchema>;
