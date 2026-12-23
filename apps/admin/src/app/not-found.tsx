import { Icon, PageContainer } from '@repo/ui';
import Link from 'next/link';

const NotFound = () => (
  <main>
    <PageContainer variant="admin">
      <div className="flex flex-col items-center gap-12 rounded-lg border-1 border-border-default bg-bg-surface px-20 py-80 text-center">
        <p className="text-16 leading-[24px] font-bold text-text-primary">
          페이지를 찾을 수 없습니다.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-6 text-15 leading-[18px] font-bold text-text-link hover:underline"
        >
          <Icon type="chevron-left" className="size-16" />
          홈으로
        </Link>
      </div>
    </PageContainer>
  </main>
);

export default NotFound;
