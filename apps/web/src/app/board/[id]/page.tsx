import { idParam } from '@repo/db/schemas';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';

import { PostDetail } from '@/components/pages/board';
import { getMemberSession } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { commentKeys, postKeys } from '@/lib/query/query-key';
import { getPostDetail, listComments } from '@/lib/server/board';
import { nullOnApiError } from '@/lib/server/errors';

// 글이 24시간마다 초기화되어 검색·공유에 깨진 링크로 남지 않게 글 제목과 내용을 넣지 않는다 (2026-12-27 PM 결정)
export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: '커뮤니티', isIndexable: false });

const BoardDetailPage = async ({ params }: PageProps<'/board/[id]'>) => {
  const { id } = await params;
  // 형식이 틀린 id·없거나 숨긴 글은 화면을 그리기 전에 서버에서 404로 보낸다(로딩 뒤 404로 바뀌지 않게)
  if (!idParam.safeParse(id).success) notFound();
  // isMine 계산용(GET 상세·댓글 Route Handler와 같다)
  const session = await getMemberSession(await headers());
  const viewerId = session?.user.id;

  const queryClient = new QueryClient();
  // 댓글은 글과 함께 읽는다. prefetchQuery는 실패해도 던지지 않는다
  const commentsPrefetch = queryClient.prefetchQuery({
    queryKey: commentKeys.list(id),
    queryFn: () => listComments(id, viewerId),
  });
  const post = await getPostDetail(id, viewerId).catch(nullOnApiError);
  if (!post) notFound();
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: postKeys.detail(id), queryFn: () => post }),
    commentsPrefetch,
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostDetail postId={id} />
    </HydrationBoundary>
  );
};

export default BoardDetailPage;
