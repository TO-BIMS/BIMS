import { PageContainer } from '@repo/ui';

import { CmsPostEditor } from '@/components/pages/cms';
import { requirePageAccess } from '@/lib/auth';

const CmsPostNewPage = async ({ searchParams }: PageProps<'/cms/posts/new'>) => {
  // 다 쓴 뒤에야 저장이 막히지 않게 만료된 세션과 권한을 먼저 확인한다
  await requirePageAccess('CMS');
  const { type } = await searchParams;

  return (
    <PageContainer variant="admin">
      <CmsPostEditor type={type === 'INTERVIEW' ? 'INTERVIEW' : 'NEWS'} />
    </PageContainer>
  );
};

export default CmsPostNewPage;
