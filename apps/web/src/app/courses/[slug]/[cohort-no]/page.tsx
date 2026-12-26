import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CohortDetail } from '@/components/pages/course-templates';
import { createPageMetadata } from '@/lib/metadata';
import { courseKeys } from '@/lib/query/query-key';
import { getCohortPage, getCourseDetail } from '@/lib/server/courses';
import { nullOnApiError } from '@/lib/server/errors';

// 숫자가 아닌 기수 번호는 API처럼 404 (04번)
const COHORT_NO_PATTERN = /^[1-9]\d*$/;

export const generateMetadata = async ({
  params,
}: PageProps<'/courses/[slug]/[cohort-no]'>): Promise<Metadata> => {
  const { slug, 'cohort-no': cohortNo } = await params;
  const cohort = COHORT_NO_PATTERN.test(cohortNo)
    ? await getCohortPage(slug, Number(cohortNo)).catch(nullOnApiError)
    : null;
  if (!cohort) return createPageMetadata({ isIndexable: false });

  return createPageMetadata({
    title: cohort.cohortName,
    description: `${cohort.cohortName}의 모집 기간, 교육 기간, 커리큘럼을 확인해 보세요. T/O Camp는 팀 프로젝트용 데모 부트캠프입니다.`,
    isIndexable: true,
  });
};

const CohortDetailPage = async ({ params }: PageProps<'/courses/[slug]/[cohort-no]'>) => {
  const { slug, 'cohort-no': cohortNoParam } = await params;
  if (!COHORT_NO_PATTERN.test(cohortNoParam)) notFound();
  const cohortNo = Number(cohortNoParam);

  // 없는 과정·기수와 비공개 과정은 화면을 그리기 전에 서버에서 404로 보낸다
  const [course, cohort] = await Promise.all([
    getCourseDetail(slug).catch(nullOnApiError),
    getCohortPage(slug, cohortNo).catch(nullOnApiError),
  ]);
  if (!course || !cohort) notFound();

  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: courseKeys.detail(slug), queryFn: () => course }),
    queryClient.prefetchQuery({
      queryKey: courseKeys.cohort(slug, cohortNo),
      queryFn: () => cohort,
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CohortDetail slug={slug} cohortNo={cohortNo} />
    </HydrationBoundary>
  );
};

export default CohortDetailPage;
