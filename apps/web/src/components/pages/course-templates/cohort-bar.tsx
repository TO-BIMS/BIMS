import { Badge, Select, TrackMark } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { RECRUIT_STATE_LABELS } from '@/lib/constants';
import type { CohortPage, CohortSummary } from '@/lib/schema/courses';
import { formatDate } from '@/lib/utils/date';

import { ApplyButton } from './apply-button';

type CohortBarProps = { cohort: CohortPage; cohorts: CohortSummary[] };

// SPEC: 04 기수 선택 줄은 고정하지 않고 페이지 맨 위에만 둔다 (2026-12-23 PM 결정)
/** 기수 선택 줄. 모바일에서는 숨긴다 */
export const CohortBar = ({ cohort, cohorts }: CohortBarProps) => {
  const router = useRouter();
  const { course, recruitState } = cohort;

  return (
    <div className="hidden border-b-1 border-border-default bg-bg-surface px-20 md:block">
      <div className="mx-auto flex h-74 max-w-1200 items-center justify-between gap-20">
        <div className="flex min-w-0 items-center gap-16">
          <TrackMark code={course.code} />
          <div className="min-w-0">
            <p className="truncate text-16 leading-[24px] font-bold text-text-primary">
              {course.name}
            </p>
            <p className="text-13 leading-[20px] text-text-secondary">
              모집 기간 {formatDate(cohort.recruitStartAt)} ~ {formatDate(cohort.recruitEndAt)}
            </p>
          </div>
          <Badge tone={recruitState === 'CLOSED' ? 'neutral' : 'brand'}>
            {RECRUIT_STATE_LABELS[recruitState]}
          </Badge>
        </div>
        <div className="flex shrink-0 items-center gap-20">
          <div className="flex items-center gap-10">
            <span aria-hidden className="text-14 text-text-secondary">
              기수
            </span>
            <div className="w-169">
              <Select
                aria-label="기수"
                size="sm"
                value={String(cohort.number)}
                options={cohorts.map(({ number, name }) => ({
                  value: String(number),
                  label: name,
                }))}
                onChange={(number) => router.push(`/courses/${course.slug}/${number}`)}
              />
            </div>
          </div>
          <ApplyButton cohort={cohort} />
        </div>
      </div>
    </div>
  );
};
