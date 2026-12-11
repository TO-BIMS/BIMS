import type { pageResponse } from '@repo/db/schemas';
import type { z } from 'zod';

import { axiosInstance } from '@/api/core';
import type { postListItemSchema } from '@/lib/schema/board';

// 00번 Page<PostListItem> = { data: PostListItem[], page }
type PostPage = z.infer<ReturnType<typeof pageResponse<typeof postListItemSchema>>>;

/** GET /api/board/posts?page= (10번, 페이지당 10개, 최신순) */
export const getPosts = async (page: number): Promise<PostPage> => {
  const response = await axiosInstance.get<PostPage>('/board/posts', {
    params: { page },
  });
  return response.data;
};
