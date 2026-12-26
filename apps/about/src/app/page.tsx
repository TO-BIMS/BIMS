import { Button, PageContainer } from '@repo/ui';
import type { Metadata } from 'next';

import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata();

const HomePage = () => (
  <PageContainer>
    <div className="flex min-h-screen flex-col items-center justify-center gap-24 p-24">
      <h1 className="text-32 font-bold">T/O</h1>
      {/* 세팅 확인용: 개발자 도구에서 100px × 100px인지 확인 (400px이면 Tailwind px 설정이 안 불러와진 것) */}
      <div data-testid="px-check" className="h-100 w-100 bg-neutral-900" />
      <Button>@repo/ui Button</Button>
    </div>
  </PageContainer>
);

export default HomePage;
