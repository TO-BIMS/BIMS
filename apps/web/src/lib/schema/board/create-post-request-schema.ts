import { storageKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

import { BOARD_IMAGE_COUNT_MESSAGE, BOARD_IMAGE_MAX } from '@/lib/constants';

import { postFormSchema } from './post-form-schema';

/**
 * 10번 `CreatePostRequest` (POST /api/board/posts). title·contentHtml 규칙은 postFormSchema와 같다.
 * 서버가 sanitize + toStorageHtml. imageKeys와 본문 <img>가 같은 목록인지는 route에서 확인한다.
 */
export const createPostRequestSchema = postFormSchema.extend({
  /** 0~5개. 새 이미지 'temp/...', 기존 이미지 'board/...' */
  imageKeys: z.array(storageKeySchema).max(BOARD_IMAGE_MAX, BOARD_IMAGE_COUNT_MESSAGE),
});

export type CreatePostRequest = z.infer<typeof createPostRequestSchema>;
