import { Icon, SegmentedField } from '@repo/ui';
import type { Control } from 'react-hook-form';

import type { CohortFormValues } from '@/lib/schema/cohorts';

const RECRUIT_OPTIONS = [
  { value: 'OFF', label: '사용 안 함' },
  { value: 'OPTIONAL', label: '선택' },
  { value: 'REQUIRED', label: '필수' },
];

type CohortOptionsSectionProps = { control: Control<CohortFormValues>; isLocked: boolean };

export const CohortOptionsSection = ({ control, isLocked }: CohortOptionsSectionProps) => (
  <section className="flex flex-col gap-20 rounded-lg border-1 border-border-default bg-bg-surface p-28">
    <h2 className="text-17 leading-[26px] font-bold text-text-primary">모집 옵션</h2>
    <SegmentedField
      control={control}
      name="portfolio"
      label="포트폴리오"
      options={RECRUIT_OPTIONS}
      disabled={isLocked}
    />
    <SegmentedField
      control={control}
      name="essay"
      label="자소서"
      options={RECRUIT_OPTIONS}
      disabled={isLocked}
    />
    {isLocked ? (
      <p className="flex items-center gap-6 text-13 leading-[18px] font-bold text-status-warning-fg">
        <Icon type="lock" className="size-14" />
        잠김 · 첫 신청이 들어와 모집 옵션을 바꿀 수 없습니다.
      </p>
    ) : (
      <p className="text-13 leading-[18px] text-text-secondary">
        첫 신청이 들어오면 모집 옵션이 잠깁니다.
      </p>
    )}
  </section>
);
