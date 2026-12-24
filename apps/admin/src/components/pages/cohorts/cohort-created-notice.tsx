import { buttonVariants, Notice } from '@repo/ui';

import { useCourses } from '@/hooks/courses';
import { HIDDEN_COURSE_MESSAGE } from '@/lib/constants';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';

type CohortCreatedNoticeProps = { cohort: AdminCohortListItem; webUrl?: string };

export const CohortCreatedNotice = ({ cohort, webUrl }: CohortCreatedNoticeProps) => {
  const { data: courses = [] } = useCourses();
  const course = courses.find((item) => item.id === cohort.courseId);
  if (!course) return null;

  const publicPath = `/courses/${course.slug}/${cohort.number}`;

  return (
    <div className="flex items-center gap-16">
      <Notice
        tone="success"
        title="상세 페이지가 생성되었습니다."
        description={course.isVisible ? publicPath : HIDDEN_COURSE_MESSAGE}
        className="flex-1"
      />
      {course.isVisible && webUrl && (
        <a
          href={`${webUrl}${publicPath}`}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: 'secondary' })}
        >
          페이지 보기
        </a>
      )}
    </div>
  );
};
