import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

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
import { bannerKeys, cmsPostKeys, courseKeys } from '@/lib/query/query-key';
import { listBanners, listCmsPosts } from '@/lib/server/cms';
import { listCourseCards } from '@/lib/server/courses';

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
    // Hero·CONTACT는 화면 끝까지 칠하므로 layout main의 여백만큼 밖으로 뺀다
    <div className="-mx-16 -my-60 md:-mx-20 md:-my-80">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <HomeHero />
        <div className="px-16 py-60 md:px-20 md:py-80">
          <div className="mx-auto flex max-w-568 flex-col gap-60 md:max-w-1200 md:gap-72">
            <HomeCourses />
            <HomeAbout />
            <HomeInterviews />
            <HomeNews />
            <HomeFaq />
          </div>
        </div>
        <HomeContact />
      </HydrationBoundary>
    </div>
  );
};

export default HomePage;
