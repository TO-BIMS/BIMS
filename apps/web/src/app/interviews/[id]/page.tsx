import { idParam } from '@repo/db/schemas';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import { InterviewDetail } from '@/components/pages/interviews';
import { cmsPostKeys } from '@/lib/query/query-key';
import { getCmsPostDetail } from '@/lib/server/cms';

// 없거나 DRAFT·HIDDEN이면 prefetch가 실패해 캐시에 남지 않고, InterviewDetail이 404를 받아 notFound()를 부른다
const InterviewDetailPage = async ({ params }: PageProps<'/interviews/[id]'>) => {
  const { id } = await params;
  // 형식이 틀린 id는 서버가 400을 주므로, 다시 시도 화면에 갇히지 않게 요청 전에 걸러 낸다
  if (!idParam.safeParse(id).success) notFound();

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: cmsPostKeys.detail(id),
    queryFn: () => getCmsPostDetail(id),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <InterviewDetail postId={id} />
    </HydrationBoundary>
  );
};

export default InterviewDetailPage;
