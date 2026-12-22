import { PageContainer } from '@repo/ui';

import { BackLink } from '@/components/ui';

const NotFound = () => (
  <PageContainer>
    <div className="flex flex-col items-center gap-12 rounded-lg border-1 border-border-default bg-bg-surface px-20 py-80 text-center">
      <p className="text-16 leading-[24px] font-bold text-text-primary">
        페이지를 찾을 수 없습니다.
      </p>
      <BackLink href="/" label="홈으로" />
    </div>
  </PageContainer>
);

export default NotFound;
