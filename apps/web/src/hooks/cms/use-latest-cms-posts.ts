import { useQuery } from '@tanstack/react-query';

import { cmsPostLatestQueryOptions } from '@/lib/query/query-options/cms';
import type { CmsPostCard } from '@/lib/schema/cms';

/** 메인 홈 최신 n개 (후기 HOME_INTERVIEW_COUNT, 뉴스 HOME_NEWS_COUNT) */
export const useLatestCmsPosts = (type: CmsPostCard['type'], limit: number) =>
  useQuery(cmsPostLatestQueryOptions(type, limit));
