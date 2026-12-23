import { PageContainer } from '@repo/ui';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { CmsPostEditor } from '@/components/pages/cms';
import { getAdminSession } from '@/lib/auth';

const CmsPostNewPage = async ({ searchParams }: PageProps<'/cms/posts/new'>) => {
  // 조회가 없는 화면이라 만료된 세션을 여기서 확인한다. 다 쓴 뒤에야 저장이 막히지 않게 한다
  if (!(await getAdminSession(await headers()))) redirect('/login');
  const { type } = await searchParams;

  return (
    <PageContainer variant="admin">
      <CmsPostEditor type={type === 'INTERVIEW' ? 'INTERVIEW' : 'NEWS'} />
    </PageContainer>
  );
};

export default CmsPostNewPage;
