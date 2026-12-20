import { Badge, Button, buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

import { RECRUIT_STATE_LABELS } from '@/lib/constants';
import type { CourseCard } from '@/lib/schema/courses';
import { formatClassTime } from '@/lib/utils/courses';
import { formatDate } from '@/lib/utils/date';

// 두 버튼이 한 줄에 안 들어가면 줄을 바꿔 각각 카드 너비를 채운다 (2026-12-21 PM 결정)
const BUTTON_FLEX = 'grow basis-151';

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:gap-x-28">
    <dt className="text-14 leading-[20px] text-text-secondary md:w-56">{label}</dt>
    <dd className="text-14 leading-[20px] text-text-primary">{value}</dd>
  </div>
);

/** WEB-01 과정 카드. 대표 기수가 없으면 썸네일·과정 이름만 보인다 */
export const HomeCourseCard = ({ course }: { course: CourseCard }) => {
  const cohort = course.featuredCohort;

  return (
    <li className="flex flex-col overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
      <div className="relative h-210 bg-bg-brand">
        {/* next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={course.thumbnailUrl} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 p-20">
          {cohort && (
            <Badge tone={cohort.recruitState === 'OPEN' ? 'brand' : 'neutral'} size="md">
              {RECRUIT_STATE_LABELS[cohort.recruitState]}
            </Badge>
          )}
          {cohort && (
            <p className="mt-12 text-21 leading-[32px] font-bold text-text-primary md:text-24 md:leading-[36px]">
              {cohort.name}
            </p>
          )}
          <h3 className="text-14 leading-[20px] font-bold text-text-body">{course.name}</h3>
        </div>
      </div>
      {cohort && (
        <div className="flex flex-1 flex-col p-28">
          <dl className="flex flex-col gap-10">
            <InfoRow
              label="모집 기간"
              value={`${formatDate(cohort.recruitStartAt)} ~ ${formatDate(cohort.recruitEndAt)}`}
            />
            <InfoRow
              label="교육 기간"
              value={`${formatDate(cohort.startDate)} ~ ${formatDate(cohort.endDate)}`}
            />
            <InfoRow label="수업 시간" value={formatClassTime(cohort.classTime)} />
            <InfoRow label="정원" value={`${cohort.capacity}명`} />
          </dl>
          <div className="mt-auto flex flex-wrap gap-8 pt-24">
            {cohort.recruitState === 'OPEN' ? (
              <Link
                href={`/apply/${cohort.id}`}
                className={buttonVariants({ className: BUTTON_FLEX })}
              >
                지원하기
              </Link>
            ) : (
              <Button disabled className={BUTTON_FLEX}>
                {RECRUIT_STATE_LABELS[cohort.recruitState]}
              </Button>
            )}
            <Link
              href={`/courses/${course.slug}/${cohort.number}`}
              className={buttonVariants({ variant: 'secondary', className: BUTTON_FLEX })}
            >
              커리큘럼 보기
              <Icon type="chevron-right" className="size-16" />
            </Link>
          </div>
        </div>
      )}
    </li>
  );
};
