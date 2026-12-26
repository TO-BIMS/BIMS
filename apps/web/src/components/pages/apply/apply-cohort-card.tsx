import { Badge } from '@repo/ui';

import { CohortInfo } from '@/components/ui';
import { RECRUIT_STATE_LABELS } from '@/lib/constants';
import type { ApplyForm } from '@/lib/schema/applications';

/** 신청하는 기수의 정보 카드. 모집 중일 때만 그린다 */
export const ApplyCohortCard = ({ course, cohort }: Pick<ApplyForm, 'course' | 'cohort'>) => (
  <section className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <div className="relative h-210 bg-bg-brand">
      {/* next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={course.thumbnailUrl} alt="" className="size-full object-cover" />
      <div className="absolute inset-0 p-24">
        <Badge tone="brand" size="md">
          {RECRUIT_STATE_LABELS[cohort.recruitState]}
        </Badge>
        <h2 className="mt-12 text-21 leading-[32px] font-bold text-text-primary md:text-24 md:leading-[36px]">
          {cohort.name}
        </h2>
      </div>
    </div>
    <div className="p-24">
      <CohortInfo cohort={cohort} />
    </div>
  </section>
);
