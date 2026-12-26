import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import {
  BoardFilters,
  BoardTabs,
  CommentsView,
  PostsView,
  ReportFilters,
  ReportsView,
} from '@/components/pages/board';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { commentKeys, postKeys, reportKeys } from '@/lib/query/query-key';
import { adminBoardReportListQuerySchema, adminPostListQuerySchema } from '@/lib/schema/board';
import { listAdminComments, listAdminPosts, listAdminReports } from '@/lib/server/board';

export const generateMetadata = (): Metadata => createPageMetadata('게시판 관리');

const TAB_DESCRIPTIONS = {
  posts: '숨김 처리한 글은 공개 커뮤니티에서 보이지 않습니다.',
  comments: '숨김 처리한 댓글은 공개 커뮤니티에서 보이지 않습니다.',
  reports:
    '승인한 신고의 글 · 댓글은 사용자 화면에서 숨겨집니다. 처리한 신고는 다시 바꿀 수 없습니다.',
};

const CmsBoardPage = async ({ searchParams }: PageProps<'/cms/board'>) => {
  await requirePageAccess('BOARD');
  const params = await searchParams;
  const { tab: tabParam } = params;
  // 없는 탭 이름이면 게시글 탭을 보여 준다
  const tab = tabParam === 'comments' || tabParam === 'reports' ? tabParam : 'posts';
  // 주소의 조건이 잘못됐으면 전체 목록을 보여 준다
  const parsed = adminPostListQuerySchema.safeParse(params);
  const query = parsed.data ?? adminPostListQuerySchema.parse({});
  // 신고 탭은 조건이 달라 따로 검사한다
  const parsedReport = adminBoardReportListQuerySchema.safeParse(params);
  const reportQuery = parsedReport.data ?? adminBoardReportListQuerySchema.parse({});

  const queryClient = new QueryClient();
  if (tab === 'posts') {
    // 키는 usePosts와 같아야 캐시를 이어받는다
    await queryClient.prefetchQuery({
      queryKey: postKeys.list(query),
      queryFn: () => listAdminPosts(query),
    });
  }

  if (tab === 'comments') {
    await queryClient.prefetchQuery({
      queryKey: commentKeys.list(query),
      queryFn: () => listAdminComments(query),
    });
  }

  if (tab === 'reports') {
    await queryClient.prefetchQuery({
      queryKey: reportKeys.list(reportQuery),
      queryFn: () => listAdminReports(reportQuery),
    });
  }

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          게시판 관리
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">{TAB_DESCRIPTIONS[tab]}</p>
      </div>
      <div className="flex items-end gap-16">
        <BoardTabs tab={tab} />
        {tab === 'reports' ? <ReportFilters /> : <BoardFilters tab={tab} />}
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        {tab === 'posts' && <PostsView query={query} />}
        {tab === 'comments' && <CommentsView query={query} />}
        {tab === 'reports' && <ReportsView query={reportQuery} />}
      </HydrationBoundary>
    </PageContainer>
  );
};
export default CmsBoardPage;
