import { useQuery } from '@tanstack/react-query';

import { getPosts } from '@/api/board';
import { postKeys } from '@/lib/query-key';

export const usePosts = () => useQuery({ queryKey: postKeys.list(), queryFn: getPosts });
