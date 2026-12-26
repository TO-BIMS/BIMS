import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';

import { CourseForm } from '@/components/pages/courses';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata('과정 등록');

const CourseNewPage = async () => {
  // 다 쓴 뒤에야 저장이 막히지 않게 만료된 세션과 권한을 먼저 확인한다
  await requirePageAccess('COURSES');

  return (
    <PageContainer variant="admin">
      <CourseForm />
    </PageContainer>
  );
};

export default CourseNewPage;
