import type { CourseTemplateKey } from '@repo/db/constants';
import { Badge, buttonVariants, Icon } from '@repo/ui';
import type { ReactNode } from 'react';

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

// 모바일에서는 '~' 뒤에서 줄을 바꿔 항목 사이 간격을 일정하게 둔다 (2026-12-21 PM 결정)
const Period = ({ start, end }: { start: string; end: string }) => (
  <>
    {formatDate(start)} ~ <br className="md:hidden" />
    {formatDate(end)}
  </>
);

const HeroInfo = ({ label, value }: { label: string; value: ReactNode }) => (
  <div>
    <dt className="text-13 leading-[20px] font-medium text-text-primary/60">{label}</dt>
    <dd className="mt-2 text-16 leading-[24px] font-bold text-text-primary min-[1024px]:text-18 min-[1024px]:leading-[27px]">
      {value}
    </dd>
  </div>
);

// SPEC: 04 PM 결정(2026-12-23) 제목·설명·날짜의 글자 크기는 홈 배너(home-hero.tsx)와 같다
export const TemplateHero = ({ cohort, content }: TemplateHeroProps) => {
  const { templateKey } = cohort.course;

  return (
    <section
      className={`relative flex min-h-500 overflow-hidden px-16 py-32 md:min-h-560 md:px-20 md:py-60 ${HERO_BG[templateKey]}`}
    >
      {/* 장식 이미지. PC는 늘리지 않고 가운데에, 모바일은 높이 500에 맞춰 줄여 오른쪽에서 50px 띄운다(2026-12-21 PM 결정) */}
      <picture>
        <source
          media="(min-width: 800px)"
          srcSet={`/assets/template/template-bg-${templateKey}.webp`}
        />
        <img
          src={`/assets/template/template-bg-mo-${templateKey}.webp`}
          alt=""
          className="absolute -top-8 right-50 h-500 w-auto max-w-none md:top-0 md:right-auto md:left-1/2 md:h-560 md:w-1440 md:-translate-x-1/2"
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
            {cohort.course.code} {cohort.number}
          </Badge>
        </div>
        <h1 className="mt-20 font-ibm-plex text-30 leading-[36px] font-bold break-keep text-text-primary min-[1024px]:text-48 min-[1024px]:leading-[58px]">
          {content.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-14 text-16 leading-[24px] break-keep text-text-primary/75 min-[1024px]:mt-16 min-[1024px]:text-18 min-[1024px]:leading-[27px]">
          {content.description}
        </p>
        <dl className="mt-auto flex gap-20 pt-24 md:gap-32">
          <HeroInfo
            label="모집 기간"
            value={<Period start={cohort.recruitStartAt} end={cohort.recruitEndAt} />}
          />
          <HeroInfo
            label="교육 기간"
            value={<Period start={cohort.startDate} end={cohort.endDate} />}
          />
          <HeroInfo label="정원" value={`${cohort.capacity}명`} />
        </dl>
        <div className="mt-24 flex flex-wrap gap-12 md:mt-32">
          <ApplyButton cohort={cohort} size="xl" />
          <a href="#curriculum" className={buttonVariants({ variant: 'secondary', size: 'xl' })}>
            커리큘럼 보기
            <Icon type="chevron-right" className="size-16" />
          </a>
        </div>
      </div>
    </section>
  );
};
