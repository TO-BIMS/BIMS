import { idParam } from '@repo/db/schemas';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import { CmsPostDetail } from '@/components/pages/cms';
import { PageContainer } from '@/components/ui';
import { cmsPostKeys } from '@/lib/query/query-key';
import { getCmsPostDetail } from '@/lib/server/cms';
import { nullOnApiError } from '@/lib/server/errors';

const InterviewDetailPage = async ({ params }: PageProps<'/interviews/[id]'>) => {
  const { id } = await params;
  // 형식이 틀린 id는 서버가 400을 주므로, 다시 시도 화면에 갇히지 않게 요청 전에 걸러 낸다
  if (!idParam.safeParse(id).success) notFound();
  // 없거나 DRAFT·HIDDEN 글, 뉴스 글은 화면을 그리기 전에 서버에서 404로 보낸다(로딩 뒤 404로 바뀌지 않게)
  const post = await getCmsPostDetail(id).catch(nullOnApiError);
  if (post?.type !== 'INTERVIEW') notFound();

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({ queryKey: cmsPostKeys.detail(id), queryFn: () => post });

  return (
    <PageContainer>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CmsPostDetail type="INTERVIEW" postId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default InterviewDetailPage;
