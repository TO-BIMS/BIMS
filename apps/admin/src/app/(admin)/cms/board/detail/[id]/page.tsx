import { ApiError } from '@repo/api';
import { idParam } from '@repo/db/schemas';
import { buttonVariants, Icon, PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PostContentView } from '@/components/pages/board';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { postKeys } from '@/lib/query/query-key';
import { getAdminPostDetail } from '@/lib/server/board';

export const generateMetadata = (): Metadata => createPageMetadata('게시글 상세');

const CmsBoardDetailPage = async ({
  params,
  searchParams,
}: PageProps<'/cms/board/detail/[id]'>) => {
  await requirePageAccess('BOARD');
  const { id } = await params;
  const query = await searchParams;
  const commentId = query.commentId?.toString();
  // 들어온 목록의 조건. 주소로 바로 들어왔으면 없다
  const list = query.list?.toString() ?? `tab=${commentId ? 'comments' : 'posts'}`;
  const listHref = `/cms/board?${list}`;

  // 형식이 틀린 id로 조회하면 DB 오류(500)가 나서 먼저 막는다
  if (!idParam.safeParse(id).success) notFound();
  const post = await getAdminPostDetail(id).catch((error: unknown) => {
    // 없거나 삭제된 글만 404로 보내고 DB 장애 등은 에러 화면으로 넘긴다
    if (error instanceof ApiError) return null;
    throw error;
  });
  if (!post) notFound();
  if (commentId && !post.comments.some((comment) => comment.id === commentId)) notFound();

  const queryClient = new QueryClient();
  queryClient.setQueryData(postKeys.detail(id), post);

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div className="flex flex-col items-start gap-16">
        <Link href={listHref} className={buttonVariants({ variant: 'link', className: 'text-15' })}>
          <Icon type="chevron-left" className="size-16" />
          목록으로
        </Link>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          {commentId ? '댓글 상세' : '게시글 상세'}
        </h1>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <PostContentView postId={id} commentId={commentId} listHref={listHref} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsBoardDetailPage;
