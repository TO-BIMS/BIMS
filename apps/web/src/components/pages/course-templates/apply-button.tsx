'use client';

import { Button, buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

import { ANALYTICS_EVENTS, trackEvent } from '@/lib/analytics';
import { RECRUIT_STATE_LABELS } from '@/lib/constants';
import type { CohortPage } from '@/lib/schema/courses';

type ApplyButtonProps = {
  cohort: Pick<CohortPage, 'recruitState' | 'applyHref'>;
  size?: 'lg' | 'xl';
  hasArrow?: boolean;
};

/** 모집 중이면 신청 폼으로 가고, 아니면 비활성 버튼. 상태는 서버 값 그대로 쓴다 */
export const ApplyButton = ({ cohort, size, hasArrow }: ApplyButtonProps) => {
  if (cohort.recruitState !== 'OPEN') {
    return (
      <Button disabled size={size}>
        {RECRUIT_STATE_LABELS[cohort.recruitState]}
      </Button>
    );
  }

  return (
    <Link
      href={cohort.applyHref}
      onClick={() => trackEvent(ANALYTICS_EVENTS.ENROLL_CLICK)}
      className={buttonVariants({ size })}
    >
      신청하기
      {hasArrow && <Icon type="chevron-right" className="size-16" />}
    </Link>
  );
};
