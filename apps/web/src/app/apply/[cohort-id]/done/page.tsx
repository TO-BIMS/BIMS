import { idSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ApplyDone } from '@/components/pages/apply';
import { createPageMetadata } from '@/lib/metadata';
import { getApplyForm } from '@/lib/server/applications';
import { nullOnApiError } from '@/lib/server/errors';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: '지원 접수 완료', isIndexable: false });

const ApplyDonePage = async ({ params }: PageProps<'/apply/[cohort-id]/done'>) => {
  const { 'cohort-id': cohortId } = await params;
  // 형식이 틀린 id로 조회하면 DB 오류(500)가 나서 먼저 막는다
  if (!idSchema.safeParse(cohortId).success) notFound();
  const applyForm = await getApplyForm(cohortId).catch(nullOnApiError);
  if (!applyForm) notFound();

  return (
    <PageContainer>
      <ApplyDone course={applyForm.course} cohort={applyForm.cohort} />
    </PageContainer>
  );
};

export default ApplyDonePage;
