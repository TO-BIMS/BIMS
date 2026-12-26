import { notFound, redirect } from 'next/navigation';

import { getCourseDetail } from '@/lib/server/courses';
import { nullOnApiError } from '@/lib/server/errors';

/** 대표 기수(모집 중 > 모집 예정 > 최근) 상세로 보낸다. 없는·비공개 과정과 기수가 없는 과정은 404 */
const CoursePage = async ({ params }: PageProps<'/courses/[slug]'>) => {
  const { slug } = await params;
  const course = await getCourseDetail(slug).catch(nullOnApiError);
  if (!course?.redirectCohortNo) notFound();

  redirect(`/courses/${slug}/${course.redirectCohortNo}`);
};

export default CoursePage;
