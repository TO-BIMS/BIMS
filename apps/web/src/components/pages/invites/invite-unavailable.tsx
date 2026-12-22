import { buttonVariants } from '@repo/ui';
import Link from 'next/link';

import { InviteResultCard } from './invite-result-card';

const TITLES = {
  NOT_FOUND: '존재하지 않는 초대 링크입니다.',
  USED: '이미 사용된 코드입니다.',
  REVOKED: '더 이상 사용할 수 없는 초대 링크입니다.',
  EXPIRED: '만료된 초대 링크입니다.',
};

/** WEB-15 쓸 수 없는 초대 링크. 재발급 안내는 만료·무효에만 보인다 (06번) */
export const InviteUnavailable = ({ reason }: { reason: keyof typeof TITLES }) => {
  const canReissue = reason === 'EXPIRED' || reason === 'REVOKED';

  return (
    <InviteResultCard
      tone="error"
      title={TITLES[reason]}
      description={canReissue ? '재발급이 필요하면 문의하기로 요청해 주세요.' : undefined}
    >
      <div className="mt-28 flex flex-wrap justify-center gap-10">
        <Link href="/" className={buttonVariants({ variant: 'outline' })}>
          홈으로
        </Link>
        {canReissue && (
          <Link href="/contact" className={buttonVariants({ variant: 'secondary' })}>
            문의하기
          </Link>
        )}
      </div>
    </InviteResultCard>
  );
};
