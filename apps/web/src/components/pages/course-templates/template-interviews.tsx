import { CohortBadge } from '@repo/ui';
import Link from 'next/link';

import type { CohortPage } from '@/lib/schema/courses';

import { SectionTitle } from './section-title';

type Interview = CohortPage['interviews'][number];

const InterviewCard = ({ interview }: { interview: Interview }) => (
  <li>
    <Link
      href={`/interviews/${interview.id}`}
      className="relative block h-full rounded-lg bg-bg-surface p-18 after:absolute after:-bottom-10 after:left-36 after:size-20 after:rotate-45 after:bg-bg-surface hover:bg-bg-brand-subtle hover:after:bg-bg-brand-subtle md:p-28"
    >
      <div className="flex items-start justify-between">
        {/* 큰 따옴표 글자는 아래가 비어 있어 줄 높이를 줄인다 */}
        <span aria-hidden className="h-32 text-58 leading-[58px] font-bold text-action-secondary">
          “
        </span>
        {interview.cohortBadge && <CohortBadge badge={interview.cohortBadge} />}
      </div>
      <h3 className="mt-10 text-17 leading-[26px] font-bold wrap-break-word break-keep text-text-primary">
        {interview.title}
      </h3>
      <p className="mt-8 text-15 leading-[24px] wrap-break-word break-keep text-text-body">
        {interview.excerpt}
      </p>
    </Link>
  </li>
);

/** 게시된 후기 최신 3개. 없으면 구역을 그리지 않는다 */
export const TemplateInterviews = ({ interviews }: { interviews: Interview[] }) => {
  if (interviews.length === 0) return null;

  return (
    <section>
      <div className="flex items-end justify-between gap-16">
        <SectionTitle title="먼저 수료한 선배들의 이야기" />
        <Link
          href="/interviews"
          className="shrink-0 text-15 leading-[33px] font-bold text-action-secondary hover:underline"
        >
          전체 보기
        </Link>
      </div>
      <ul className="mt-20 grid grid-cols-1 gap-32 md:grid-cols-3 md:gap-24">
        {interviews.map((interview) => (
          <InterviewCard key={interview.id} interview={interview} />
        ))}
      </ul>
    </section>
  );
};
