import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import { CohortDetail } from '@/components/pages/course-templates';
import { courseKeys } from '@/lib/query/query-key';
import { getCohortPage, getCourseDetail } from '@/lib/server/courses';
import { nullOnApiError } from '@/lib/server/errors';

const CohortDetailPage = async ({ params }: PageProps<'/courses/[slug]/[cohort-no]'>) => {
  const { slug, 'cohort-no': cohortNoParam } = await params;
  // 숫자가 아닌 기수 번호는 API처럼 404 (04번)
  if (!/^[1-9]\d*$/.test(cohortNoParam)) notFound();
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
