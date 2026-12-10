import { PostEdit } from '@/components/pages/board';

const BoardEditPage = async ({ params }: PageProps<'/board/[id]/edit'>) => {
  const { id } = await params;
  return <PostEdit postId={id} />;
};

export default BoardEditPage;
