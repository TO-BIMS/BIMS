import { PageContainer } from '@repo/ui';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { BannerForm } from '@/components/pages/banners';
import { getAdminSession } from '@/lib/auth';

const BannerNewPage = async () => {
  // 조회가 없는 화면이라 만료된 세션을 여기서 확인한다. 다 쓴 뒤에야 저장이 막히지 않게 한다
  if (!(await getAdminSession(await headers()))) redirect('/login');

  return (
    <PageContainer variant="admin">
      <BannerForm />
    </PageContainer>
  );
};

export default BannerNewPage;
