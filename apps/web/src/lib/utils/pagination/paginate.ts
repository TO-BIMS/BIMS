import { POSTS_PER_PAGE } from '@/lib/constants';

export const paginate = <T>(items: T[], page: number, perPage = POSTS_PER_PAGE): T[] => {
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
};
