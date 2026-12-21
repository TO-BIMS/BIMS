import type { CourseTemplateKey } from '@repo/db/constants';
import { Badge, buttonVariants, Icon } from '@repo/ui';

import { RECRUIT_STATE_LABELS } from '@/lib/constants';
import type { CohortPage } from '@/lib/schema/courses';
import { formatDate } from '@/lib/utils/date';

import { ApplyButton } from './apply-button';

export type HeroContent = { titleLines: string[]; description: string };

type TemplateHeroProps = { cohort: CohortPage; content: HeroContent };

// 배경 이미지의 바탕색과 같은 색이라 이미지보다 넓은 화면에서도 이어져 보인다
const HERO_BG: Record<CourseTemplateKey, string> = {
  fe: 'bg-badge-fe-strong',
  be: 'bg-badge-be-strong',
  ai: 'bg-badge-ai-strong',
};

const HeroInfo = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-13 leading-[20px] text-text-primary/60">{label}</dt>
    <dd className="mt-2 text-16 leading-[24px] font-bold text-text-primary">{value}</dd>
  </div>
);

export const TemplateHero = ({ cohort, content }: TemplateHeroProps) => {
  const { templateKey } = cohort.course;

  return (
    <section
      className={`relative flex min-h-600 overflow-hidden px-16 py-32 md:min-h-560 md:items-center md:px-20 md:py-60 ${HERO_BG[templateKey]}`}
    >
      {/* 장식 이미지. 늘리지 않고 가운데에 둔다(2026-12-21 PM 결정) */}
      <picture>
        <source
          media="(min-width: 800px)"
          srcSet={`/assets/template/template-bg-${templateKey}.webp`}
        />
        <img
          src={`/assets/template/template-bg-mo-${templateKey}.webp`}
          alt=""
          className="absolute top-0 left-1/2 h-600 w-375 max-w-none -translate-x-1/2 md:h-560 md:w-1440"
        />
      </picture>
      <div className="relative mx-auto flex w-full max-w-568 flex-col md:max-w-1200">
        <div className="flex flex-wrap gap-8">
          <Badge
            tone={cohort.recruitState === 'CLOSED' ? 'neutral' : 'brand'}
            size="md"
            className={cohort.recruitState === 'OPEN' ? 'border-transparent bg-bg-surface' : ''}
          >
            {RECRUIT_STATE_LABELS[cohort.recruitState]}
          </Badge>
          <Badge tone={templateKey} size="md">
            {cohort.cohortName}
          </Badge>
        </div>
        <h1 className="mt-20 font-ibm-plex text-27 leading-[32px] font-bold break-keep text-text-primary md:text-44 md:leading-[53px]">
          {content.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-10 text-17 leading-[26px] break-keep text-text-primary/75">
          {content.description}
        </p>
        <dl className="mt-auto grid grid-cols-[1fr_1fr_auto] gap-16 pt-24 md:mt-0 md:flex md:gap-32">
          <HeroInfo
            label="모집 기간"
            value={`${formatDate(cohort.recruitStartAt)} ~ ${formatDate(cohort.recruitEndAt)}`}
          />
          <HeroInfo
            label="교육 기간"
            value={`${formatDate(cohort.startDate)} ~ ${formatDate(cohort.endDate)}`}
          />
          <HeroInfo label="정원" value={`${cohort.capacity}명`} />
        </dl>
        <div className="mt-24 flex flex-wrap gap-12 md:mt-32">
          <ApplyButton cohort={cohort} size="xl" closedLabel="모집이 마감되었어요" />
          <a href="#curriculum" className={buttonVariants({ variant: 'secondary', size: 'xl' })}>
            커리큘럼 보기
            <Icon type="chevron-right" className="size-16" />
          </a>
        </div>
      </div>
    </section>
  );
};
