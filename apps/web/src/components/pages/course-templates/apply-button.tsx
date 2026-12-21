import { Button, buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

import { RECRUIT_STATE_LABELS } from '@/lib/constants';
import type { CohortPage } from '@/lib/schema/courses';

type ApplyButtonProps = {
  cohort: Pick<CohortPage, 'recruitState' | 'applyHref'>;
  size?: 'lg' | 'xl';
  /** 모집 마감일 때 문구. Hero만 다르다 */
  closedLabel?: string;
  hasArrow?: boolean;
};

/** 모집 중이면 신청 폼으로 가고, 아니면 비활성 버튼. 상태는 서버 값 그대로 쓴다 */
export const ApplyButton = ({
  cohort,
  size,
  closedLabel = RECRUIT_STATE_LABELS.CLOSED,
  hasArrow,
}: ApplyButtonProps) => {
  if (cohort.recruitState !== 'OPEN') {
    return (
      <Button disabled size={size}>
        {cohort.recruitState === 'CLOSED' ? closedLabel : RECRUIT_STATE_LABELS.UPCOMING}
      </Button>
    );
  }

  return (
    <Link href={cohort.applyHref} className={buttonVariants({ size })}>
      신청하기
      {hasArrow && <Icon type="chevron-right" className="size-16" />}
    </Link>
  );
};
