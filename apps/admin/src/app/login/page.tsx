import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { LoginForm } from '@/components/pages/auth';
import { getAdminSession } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata('관리자 로그인');

const LoginPage = async () => {
  // 03번: 쿠키가 아니라 실제 세션을 본다. 세션이 만료되고 쿠키만 남은 관리자도 다시 로그인할 수 있다
  if (await getAdminSession(await headers())) redirect('/');

  return (
    <PageContainer
      variant="admin"
      className="flex justify-center"
      // 38 = 맨 위 데모 배너 높이
      bgClassName="flex min-h-[calc(100dvh-38px)] items-center bg-bg-sidebar"
    >
      <LoginForm />
    </PageContainer>
  );
};

export default LoginPage;
