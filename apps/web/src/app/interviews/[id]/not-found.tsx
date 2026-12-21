import { PageContainer } from '@repo/ui';

import { BackLink } from '@/components/ui';

const InterviewNotFound = () => (
  <PageContainer>
    <div className="flex flex-col items-center gap-12 rounded-lg border-1 border-border-default bg-bg-surface px-20 py-80 text-center">
      <p className="text-16 leading-[24px] font-bold text-text-primary">
        존재하지 않거나 볼 수 없는 글입니다.
      </p>
      <BackLink href="/interviews" />
    </div>
  </PageContainer>
);

export default InterviewNotFound;
