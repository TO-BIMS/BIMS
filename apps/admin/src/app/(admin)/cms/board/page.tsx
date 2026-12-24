import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { BoardFilters, BoardTabs, CommentsView, PostsView } from '@/components/pages/board';
import { requirePageAccess } from '@/lib/auth';
import { commentKeys, postKeys } from '@/lib/query/query-key';
import { adminPostListQuerySchema } from '@/lib/schema/board';
import { listAdminComments, listAdminPosts } from '@/lib/server/board';

const CmsBoardPage = async ({ searchParams }: PageProps<'/cms/board'>) => {
  const params = await searchParams;
  const { tab: tabParam } = params;
  // 없는 탭 이름이면 게시글 탭을 보여 준다
  const tab = tabParam === 'comments' || tabParam === 'reports' ? tabParam : 'posts';
  // 주소의 조건이 잘못됐으면 전체 목록을 보여 준다
  const parsed = adminPostListQuerySchema.safeParse(params);
  const query = parsed.data ?? adminPostListQuerySchema.parse({});

  const queryClient = new QueryClient();
  const access = await requirePageAccess('BOARD');
  if (access && tab === 'posts') {
    // 키는 usePosts와 같아야 캐시를 이어받는다
    await queryClient.prefetchQuery({
      queryKey: postKeys.list(query),
      queryFn: () => listAdminPosts(query),
    });
  }

  if (access && tab === 'comments') {
    await queryClient.prefetchQuery({
      queryKey: commentKeys.list(query),
      queryFn: () => listAdminComments(query),
    });
  }

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          게시판 관리
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          숨김 처리한 글은 공개 커뮤니티에서 보이지 않아요.
        </p>
      </div>
      <div className="flex items-end gap-16">
        <BoardTabs tab={tab} />
        {tab !== 'reports' && <BoardFilters tab={tab} />}
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        {tab === 'posts' && <PostsView query={query} />}
        {tab === 'comments' && <CommentsView query={query} />}
      </HydrationBoundary>
    </PageContainer>
  );
};
export default CmsBoardPage;
