import { idSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { notFound } from 'next/navigation';

import { ApplyDone } from '@/components/pages/apply';
import { getApplyForm } from '@/lib/server/applications';
import { nullOnApiError } from '@/lib/server/errors';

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
