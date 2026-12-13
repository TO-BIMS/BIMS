import { PostDetail } from '@/components/pages/board';

// 글은 클라이언트에서 받는다(개발 중에는 MSW가 응답). 없거나 숨긴 글이면 PostDetail이 notFound()를 부른다.
const BoardDetailPage = async ({ params }: PageProps<'/board/[id]'>) => {
  const { id } = await params;
  return <PostDetail postId={id} />;
};

export default BoardDetailPage;
