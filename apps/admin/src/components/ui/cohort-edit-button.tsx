import { Button, buttonVariants, type ButtonProps } from '@repo/ui';
import Link from 'next/link';

import type { AdminCohortListItem } from '@/lib/schema/cohorts';

type CohortEditButtonProps = {
  cohort: Pick<AdminCohortListItem, 'id' | 'status'>;
  isSuperAdmin: boolean;
  size?: ButtonProps['size'];
};

/** 기수 목록과 기수 상세의 "기수 수정". COHORTS_EDIT 권한이 없으면 쓰는 쪽에서 그리지 않는다 */
export const CohortEditButton = ({ cohort, isSuperAdmin, size }: CohortEditButtonProps) => {
  // SPEC: 04 PM 결정(2026-12-24) 종료된 기수는 super_admin만 수정한다
  if (cohort.status === 'ENDED' && !isSuperAdmin) {
    return (
      <Button variant="secondary" size={size} disabled>
        기수 수정
      </Button>
    );
  }

  return (
    <Link
      href={`/cohorts/${cohort.id}/edit`}
      className={buttonVariants({ variant: 'secondary', size })}
    >
      기수 수정
    </Link>
  );
};
