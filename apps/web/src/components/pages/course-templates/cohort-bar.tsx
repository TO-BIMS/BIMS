import { Badge, Select, TrackMark } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { RECRUIT_STATE_LABELS } from '@/lib/constants';
import type { CohortPage, CohortSummary } from '@/lib/schema/courses';
import { formatDate } from '@/lib/utils/date';

import { ApplyButton } from './apply-button';

type CohortBarProps = { cohort: CohortPage; cohorts: CohortSummary[] };

/** 기수 선택 줄. 헤더 아래에 고정하고 모바일에서는 숨긴다 (04번 "화면 위 고정 영역") */
export const CohortBar = ({ cohort, cohorts }: CohortBarProps) => {
  const router = useRouter();
  const { course, recruitState } = cohort;

  return (
    // 111 = 데모 배너 38 + 헤더 73
    <div className="sticky top-111 z-10 hidden border-b-1 border-border-default bg-bg-surface px-20 md:block">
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
