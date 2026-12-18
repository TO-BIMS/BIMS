import { ApiError } from '@repo/api';
import { idParam } from '@repo/db/schemas';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { PostEdit } from '@/components/pages/board';
import { requireActiveMember } from '@/lib/auth';
import { postKeys } from '@/lib/query/query-key';
import { getPostDetail } from '@/lib/server/board';

// 401·403·404(ApiError)만 목록으로 보내고, DB 장애 같은 오류는 에러 화면으로 넘긴다
const nullOnApiError = (error: unknown) => {
  if (error instanceof ApiError) return null;
  throw error;
};

const BoardEditPage = async ({ params }: PageProps<'/board/[id]/edit'>) => {
  const { id } = await params;
  // 비로그인·밴·잘못된 id·없는(숨긴) 글·남의 글은 화면을 그리기 전에 목록으로 보낸다
  if (!idParam.safeParse(id).success) redirect('/board');
  const session = await requireActiveMember(await headers()).catch(nullOnApiError);
  if (!session) redirect('/board');
  const post = await getPostDetail(id, session.user.id).catch(nullOnApiError);
  if (!post?.isMine) redirect('/board');

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({ queryKey: postKeys.detail(id), queryFn: () => post });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostEdit postId={id} />
    </HydrationBoundary>
  );
};

export default BoardEditPage;
