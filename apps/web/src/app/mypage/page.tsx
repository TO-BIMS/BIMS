import { PageContainer } from '@repo/ui';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { MyPage } from '@/components/pages/me';
import { getMemberSession } from '@/lib/auth';

const MyPagePage = async () => {
  // proxy.ts는 쿠키만 본다. 세션이 만료되고 쿠키만 남은 경우를 여기서 막는다
  if (!(await getMemberSession(await headers()))) redirect('/login?returnTo=/mypage');

  return (
    <PageContainer width={896}>
      <MyPage />
    </PageContainer>
  );
};

export default MyPagePage;
