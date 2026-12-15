import { idParam } from '@repo/db/schemas';
import { notFound } from 'next/navigation';

import { InterviewDetail } from '@/components/pages/interviews';

// 글은 클라이언트에서 받는다. 없거나 DRAFT·HIDDEN이면 InterviewDetail이 notFound()를 부른다
const InterviewDetailPage = async ({ params }: PageProps<'/interviews/[id]'>) => {
  const { id } = await params;
  // 형식이 틀린 id는 서버가 400을 주므로, 다시 시도 화면에 갇히지 않게 요청 전에 걸러 낸다
  if (!idParam.safeParse(id).success) notFound();
  return <InterviewDetail postId={id} />;
};

export default InterviewDetailPage;
