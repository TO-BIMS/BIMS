import type { CohortPage } from '@/lib/schema/courses';
import { formatDate } from '@/lib/utils/date';

import { ApplyButton } from './apply-button';

const getApplyText = ({ cohortName, recruitState, recruitEndAt }: CohortPage) => {
  if (recruitState === 'OPEN') {
    return {
      title: `${cohortName} 모집이 진행 중입니다`,
      description: `모집 마감 ${formatDate(recruitEndAt)} · 회원가입 없이 바로 신청할 수 있습니다.`,
    };
  }
  if (recruitState === 'UPCOMING') {
    return {
      title: `${cohortName} 모집이 곧 시작됩니다`,
      description: '모집이 시작되면 신청할 수 있습니다.',
    };
  }
  return {
    title: `${cohortName} 모집이 마감되었습니다`,
    description: '다음 기수 모집이 열리면 이 페이지에서 바로 신청할 수 있습니다.',
  };
};

/** 하단 신청 안내 */
export const TemplateApply = ({ cohort }: { cohort: CohortPage }) => {
  const { title, description } = getApplyText(cohort);

  return (
    <section className="bg-bg-page px-16 py-28 md:px-20 md:py-56">
      <div className="mx-auto flex max-w-568 flex-col items-start gap-24 md:max-w-1200 md:flex-row md:items-center md:justify-between">
        <div className="break-keep">
          <h2 className="font-ibm-plex text-24 leading-[36px] font-bold text-text-primary md:text-28 md:leading-[42px]">
            {title}
          </h2>
          <p className="mt-6 text-16 leading-[24px] text-text-secondary">{description}</p>
        </div>
        <ApplyButton cohort={cohort} size="xl" hasArrow />
      </div>
    </section>
  );
};
