import { PageContainer } from '@repo/ui';

import { BannerForm } from '@/components/pages/banners';
import { requirePageAccess } from '@/lib/auth';

const BannerNewPage = async () => {
  // 다 쓴 뒤에야 저장이 막히지 않게 만료된 세션과 권한을 먼저 확인한다
  await requirePageAccess('CMS');

  return (
    <PageContainer variant="admin">
      <BannerForm />
    </PageContainer>
  );
};

export default BannerNewPage;
