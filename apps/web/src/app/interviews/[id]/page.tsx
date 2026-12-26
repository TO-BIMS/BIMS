import { idParam } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CmsPostDetail } from '@/components/pages/cms';
import { createPageMetadata } from '@/lib/metadata';
import { cmsPostKeys } from '@/lib/query/query-key';
import { getCmsPostDetail } from '@/lib/server/cms';
import { nullOnApiError } from '@/lib/server/errors';

const findPost = async (id: string) => {
  // 형식이 틀린 id는 서버가 400을 주므로, 다시 시도 화면에 갇히지 않게 요청 전에 걸러 낸다
  if (!idParam.safeParse(id).success) return null;
  const post = await getCmsPostDetail(id).catch(nullOnApiError);
  return post?.type === 'INTERVIEW' ? post : null;
};

export const generateMetadata = async ({
  params,
}: PageProps<'/interviews/[id]'>): Promise<Metadata> => {
  const post = await findPost((await params).id);
  if (!post) return createPageMetadata({ isIndexable: false });

  return createPageMetadata({
    title: post.title,
    description: post.excerpt,
    imageUrl: post.thumbnailUrl,
    isIndexable: true,
  });
};

const InterviewDetailPage = async ({ params }: PageProps<'/interviews/[id]'>) => {
  const { id } = await params;
  // 없거나 DRAFT·HIDDEN 글, 뉴스 글은 화면을 그리기 전에 서버에서 404로 보낸다(로딩 뒤 404로 바뀌지 않게)
  const post = await findPost(id);
  if (!post) notFound();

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
