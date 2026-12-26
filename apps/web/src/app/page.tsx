import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import {
  HomeAbout,
  HomeContact,
  HomeCourses,
  HomeFaq,
  HomeHero,
  HomeInterviews,
  HomeNews,
} from '@/components/pages/home';
import { HOME_INTERVIEW_COUNT, HOME_NEWS_COUNT } from '@/lib/constants';
import { createPageMetadata } from '@/lib/metadata';
import { bannerKeys, cmsPostKeys, courseKeys } from '@/lib/query/query-key';
import { listBanners, listCmsPosts } from '@/lib/server/cms';
import { listCourseCards } from '@/lib/server/courses';

export const generateMetadata = (): Metadata => createPageMetadata({ isIndexable: true });

const listLatest = async (type: 'INTERVIEW' | 'NEWS', limit: number) =>
  (await listCmsPosts({ type, page: 1, limit })).data;

const HomePage = async () => {
  // 키는 각 구역 훅(useBanners·useCourses·useLatestCmsPosts)과 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: bannerKeys.list(), queryFn: listBanners }),
    queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listCourseCards }),
    queryClient.prefetchQuery({
      queryKey: cmsPostKeys.latest('INTERVIEW', HOME_INTERVIEW_COUNT),
      queryFn: () => listLatest('INTERVIEW', HOME_INTERVIEW_COUNT),
    }),
    queryClient.prefetchQuery({
      queryKey: cmsPostKeys.latest('NEWS', HOME_NEWS_COUNT),
      queryFn: () => listLatest('NEWS', HOME_NEWS_COUNT),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeHero />
      <PageContainer className="flex flex-col gap-60 md:gap-72">
        <HomeCourses />
        <HomeAbout />
        <HomeInterviews />
        <HomeNews />
        <HomeFaq />
      </PageContainer>
      <HomeContact />
    </HydrationBoundary>
  );
};

export default HomePage;
