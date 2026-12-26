import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';

import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata();

const HomePage = () => (
  <PageContainer bgClassName="flex min-h-screen items-center">
    <div className="flex flex-col items-center gap-24">
      <h1 className="text-32 font-bold">T/O</h1>
      <p className="text-center text-16 leading-[24px] break-keep text-text-secondary">
        프로젝트 소개 페이지를 준비하고 있습니다.
      </p>
    </div>
  </PageContainer>
);

export default HomePage;
