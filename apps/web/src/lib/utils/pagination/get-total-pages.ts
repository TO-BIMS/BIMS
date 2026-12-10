import { POSTS_PER_PAGE } from '@/lib/constants';

export const getTotalPages = (totalCount: number, perPage = POSTS_PER_PAGE) =>
  Math.ceil(totalCount / perPage);
