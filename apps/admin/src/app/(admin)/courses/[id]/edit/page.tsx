import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CourseForm } from '@/components/pages/courses';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { listAdminCourses } from '@/lib/server/courses';

export const generateMetadata = (): Metadata => createPageMetadata('과정 수정');

const CourseEditPage = async ({ params }: PageProps<'/courses/[id]/edit'>) => {
  await requirePageAccess('COURSES');
  const { id } = await params;
  // SPEC: 04 과정 하나를 조회하는 API가 없어 목록에서 찾는다 (2026-12-24 PM 결정)
  const course = (await listAdminCourses()).find((item) => item.id === id);
  if (!course) notFound();

  return (
    <PageContainer variant="admin">
      <CourseForm course={course} />
    </PageContainer>
  );
};

export default CourseEditPage;
