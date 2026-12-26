import { idParam } from '@repo/db/schemas';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { PostEdit } from '@/components/pages/board';
import { requireActiveMember } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { postKeys } from '@/lib/query/query-key';
import { getPostDetail } from '@/lib/server/board';
import { nullOnApiError } from '@/lib/server/errors';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: '글 수정', isIndexable: false });

const BoardEditPage = async ({ params }: PageProps<'/board/[id]/edit'>) => {
  const { id } = await params;
  // 비로그인은 proxy.ts가 로그인으로 보낸다. 만료된 세션·밴·잘못된 id·없는(숨긴) 글·남의 글은 화면을 그리기 전에 목록으로 보낸다
  if (!idParam.safeParse(id).success) redirect('/board');
  const session = await requireActiveMember(await headers()).catch(nullOnApiError);
  if (!session) redirect('/board');
  const post = await getPostDetail(id, session.user.id).catch(nullOnApiError);
  if (!post?.isMine) redirect('/board');

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({ queryKey: postKeys.detail(id), queryFn: () => post });

  return (
    <div className="mx-auto md:max-w-896">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <PostEdit postId={id} />
      </HydrationBoundary>
    </div>
  );
};

export default BoardEditPage;
