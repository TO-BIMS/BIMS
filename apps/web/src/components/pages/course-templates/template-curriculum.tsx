import { Badge, Icon } from '@repo/ui';

import type { CohortPage } from '@/lib/schema/courses';
import { formatClassTime } from '@/lib/utils/courses';

import { CheckList } from './check-list';
import { SectionTitle } from './section-title';

export type CurriculumStep = {
  weeks: string;
  title: string;
  description: string;
  topics: string[];
  skills: string[];
  result: string;
};

type TemplateCurriculumProps = { steps: CurriculumStep[]; classTime: CohortPage['classTime'] };

const COLUMN_TITLES = ['기간', '단계', '배우는 내용', '기술', '결과물'];
// 머리글과 행의 칸 너비를 맞춘다
const COLUMNS = 'md:grid-cols-[16%_20%_27%_20%_17%]';

const Stat = ({ value, label }: { value: string; label: string }) => (
  <li className="rounded-md border-1 border-border-brand-subtle bg-bg-brand p-16 md:px-24 md:py-20">
    <strong className="block font-ibm-plex text-24 leading-[36px] font-bold text-action-primary md:text-28 md:leading-[42px]">
      {value}
    </strong>
    <span className="text-14 leading-[21px] break-keep text-text-body">{label}</span>
  </li>
);

const CurriculumRow = ({ step, order }: { step: CurriculumStep; order: number }) => (
  <li
    className={`grid gap-14 border-border-divider p-18 not-first:border-t-1 md:gap-0 md:px-28 md:py-22 ${COLUMNS}`}
  >
    <p className="flex items-center gap-10 self-start text-14 font-bold whitespace-nowrap text-text-link">
      <span
        aria-hidden
        className="flex size-30 shrink-0 items-center justify-center rounded-full bg-action-primary text-text-inverse"
      >
        {order}
      </span>
      {step.weeks}
    </p>
    <div className="break-keep md:pr-20">
      <h3 className="text-16 leading-[24px] font-bold text-text-primary">{step.title}</h3>
      <p className="mt-4 text-14 leading-[22px] text-text-secondary">{step.description}</p>
    </div>
    <CheckList
      items={step.topics}
      className="content-start text-text-primary md:pr-20"
      iconClassName="text-action-primary"
    />
    <ul className="flex flex-wrap content-start gap-6 md:pr-20">
      {step.skills.map((skill) => (
        <li key={skill}>
          <Badge tone="brand">{skill}</Badge>
        </li>
      ))}
    </ul>
    <p className="flex gap-8 self-start text-14 leading-[21px] font-bold break-keep text-text-primary">
      <Icon type="box" className="mt-1 size-18 shrink-0 text-action-primary" />
      {step.result}
    </p>
  </li>
);

/** Hero의 "커리큘럼 보기"가 #curriculum으로 온다 */
export const TemplateCurriculum = ({ steps, classTime }: TemplateCurriculumProps) => (
  // 위 고정 영역(모바일 113, PC 111) + 여백 20
  <section
    id="curriculum"
    className="scroll-mt-133 rounded-lg border-1 border-border-brand bg-bg-dark p-24 md:scroll-mt-131 md:p-36"
  >
    <SectionTitle eyebrow="CURRICULUM" title="커리큘럼" />
    <ul className="mt-24 grid grid-cols-2 gap-14 md:grid-cols-4 md:gap-16">
      <Stat value="24주" label="총 교육 기간" />
      <Stat value="960시간" label={formatClassTime(classTime)} />
      <Stat value="2회" label="팀 프로젝트" />
      <Stat value="매주" label="현업 멘토 코드 리뷰" />
    </ul>
    <div className="mt-28 overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
      <div
        aria-hidden
        className={`hidden border-b-1 border-border-default bg-bg-subtle px-28 text-13 leading-[48px] font-bold text-text-secondary md:grid ${COLUMNS}`}
      >
        {COLUMN_TITLES.map((title) => (
          <span key={title}>{title}</span>
        ))}
      </div>
      <ol>
        {steps.map((step, index) => (
          <CurriculumRow key={step.title} step={step} order={index + 1} />
        ))}
      </ol>
    </div>
  </section>
);
