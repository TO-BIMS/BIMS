import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { LoginForm } from '@/components/pages/auth';
import { getMemberSession, isSafeReturnTo } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: '로그인', isIndexable: false });

type LoginPageProps = { searchParams: Promise<{ returnTo?: string | string[] }> };

const LoginPage = async ({ searchParams }: LoginPageProps) => {
  const { returnTo } = await searchParams;
  // 03번: 허용 목록에 없는 returnTo는 버리고 / 로 보낸다
  const target = typeof returnTo === 'string' && isSafeReturnTo(returnTo) ? returnTo : '/';
  // 03번: 쿠키가 아니라 실제 세션을 본다. 세션이 만료되고 쿠키만 남은 사용자도 다시 로그인할 수 있다
  if (await getMemberSession(await headers())) redirect(target);

  return (
    <PageContainer>
      <LoginForm returnTo={target} />
    </PageContainer>
  );
};

export default LoginPage;
