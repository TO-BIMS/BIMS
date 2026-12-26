import { buttonVariants, CohortBadge, Icon } from '@repo/ui';
import Link from 'next/link';

import { TrackBox } from '@/components/ui';
import type { ApplyForm } from '@/lib/schema/applications';

/** WEB-04 접수 완료 */
export const ApplyDone = ({ course, cohort }: Pick<ApplyForm, 'course' | 'cohort'>) => (
  <div className="mx-auto max-w-642 rounded-[20px] border-1 border-border-default bg-bg-surface p-24 text-center md:p-48">
    <span className="inline-flex size-72 items-center justify-center rounded-full bg-status-success-bg text-status-success-fg">
      <Icon type="check" className="size-34" />
    </span>
    <h1 className="mt-24 font-ibm-plex text-24 leading-[34px] font-bold text-text-primary md:text-28 md:leading-[40px]">
      지원이 접수되었습니다
    </h1>
    <p className="mt-12 text-16 leading-[24px] break-keep text-text-body">
      입력하신 이메일로 신청 완료 메일을 보냈습니다.
      <br />
      결과도 이메일로 안내합니다.
    </p>
    <TrackBox code={course.code} className="mt-20 inline-flex gap-10 px-16 py-12">
      <CohortBadge badge={`${course.code} ${cohort.number}`} />
      <span className="text-15 leading-[22px] font-bold break-keep text-text-primary">
        {course.name} {cohort.name}
      </span>
    </TrackBox>
    <div className="mt-28 flex flex-wrap justify-center gap-10">
      <Link href="/" className={buttonVariants({ variant: 'outline' })}>
        홈으로
      </Link>
      <Link href="/#courses" className={buttonVariants({})}>
        다른 과정 보기
      </Link>
    </div>
  </div>
);
