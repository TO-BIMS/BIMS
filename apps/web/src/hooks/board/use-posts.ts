import { useQuery } from '@tanstack/react-query';

import { postKeys } from '@/lib/query/query-key';
import { getPosts } from '@/mocks/board';

export const usePosts = () => useQuery({ queryKey: postKeys.list(), queryFn: getPosts });
