import { EmptyState } from '@repo/ui';
import Link from 'next/link';

import { PageHeading } from '@/components/ui';
import type { ApplyForm as ApplyFormData } from '@/lib/schema/applications';

import { ApplyCohortCard } from './apply-cohort-card';
import { ApplyForm } from './apply-form';
import { ApplySteps } from './apply-steps';

/** WEB-03 수강신청 */
export const ApplyContent = ({ course, cohort, options }: ApplyFormData) => {
  const isOpen = cohort.recruitState === 'OPEN';

  return (
    <>
      <nav aria-label="현재 위치" className="mb-12 text-13 leading-[20px] text-text-secondary">
        <ol className="flex flex-wrap gap-4">
          <li>
            <Link href="/#courses" className="hover:underline">
              부트캠프
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li>
            <Link href={`/courses/${course.slug}/${cohort.number}`} className="hover:underline">
              {cohort.name}
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li aria-current="page" className="font-bold text-text-primary">
            수강신청
          </li>
        </ol>
      </nav>
      <PageHeading
        label="APPLY"
        title="수강신청"
        description={
          isOpen && '회원·비회원 구분 없이 같은 폼으로 신청합니다. 로그인은 필요 없습니다.'
        }
        className="mb-18 md:mb-28"
      />
      {/* SPEC: 05 모집 기간이 아니면 안내 카드만 보여 준다 (2026-12-22 PM 결정) */}
      {!isOpen && <EmptyState title="모집 기간이 아닙니다" />}
      {isOpen && (
        <div className="grid items-start gap-20 md:grid-cols-[minmax(0,790fr)_minmax(0,360fr)] md:gap-50">
          <ApplyForm course={course} cohort={cohort} options={options} />
          <aside className="flex flex-col gap-20 break-keep">
            <ApplyCohortCard course={course} cohort={cohort} />
            <ApplySteps />
            <div className="rounded-md bg-bg-brand px-20 py-16 text-14 leading-[22px] text-text-body">
              <p className="font-bold text-text-primary">회원가입 없이 신청할 수 있습니다.</p>
              <p>같은 이메일로 같은 기수에 중복 신청은 할 수 없습니다.</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
